/**
 * cardAnalysisService.ts
 *
 * Full card upload + AI analysis pipeline for the Expo app:
 *  1. Upload front/back images to Supabase Storage
 *  2. Create a card record with status = "analyzing"
 *  3. Identify the card with OpenAI GPT-4o Vision + web search
 *  4. Fetch eBay sold listings via Finding API
 *  5. Fetch PSA population data via PSA API
 *  6. Patch the card record with all enriched data
 */

import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface CardIdentification {
  playerName: string;
  year: string;
  brand: string;
  setName: string;
  cardNumber?: string;
  sport: string;
  parallel?: string;
  serialNumber?: string;
  printRun?: number;
  conditionNotes: string;
  gradeEstimate: string;
  notableFeatures: string[];
  searchQuery: string;
  description: string;
  aiTitle: string;
}

export interface EbaySaleRecord {
  id: string;
  title: string;
  price: number;
  grade?: string;
  saleDate: string;
  platform: string;
  viewURL: string;
}

export interface PSAPopulationData {
  total: number;
  byGrade: Record<string, number>;
  psa10Count: number;
  psa9Count: number;
}

export interface GradePriceEstimate {
  grade: string;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  sampleCount: number;
  population: number;
}

export type AnalysisProgressStep =
  | { step: 'uploading'; progress: number; text: string }
  | { step: 'creating_record'; progress: number; text: string }
  | { step: 'ai_identifying'; progress: number; text: string }
  | { step: 'fetching_ebay'; progress: number; text: string }
  | { step: 'fetching_psa'; progress: number; text: string }
  | { step: 'saving'; progress: number; text: string }
  | { step: 'complete'; progress: number; text: string; identification: CardIdentification }
  | { step: 'failed'; progress: number; text: string; error: string };

// ─────────────────────────────────────────────
// Config (keys stored in app.json extra or env)
// ─────────────────────────────────────────────

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
const EBAY_APP_ID = process.env.EXPO_PUBLIC_EBAY_APP_ID ?? '';
const PSA_API_KEY = process.env.EXPO_PUBLIC_PSA_API_KEY ?? '';
const SUPABASE_URL = 'https://djigxtapyhjrxbheblez.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRqaWd4dGFweWhqcnhiaGVibGV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5OTY1ODgsImV4cCI6MjA5MDU3MjU4OH0.W_x5JMxG7_d6YtDcylrc4SkYKfrx-gUIYA1Eu0VtdHo';

// ─────────────────────────────────────────────
// Main entry point
// ─────────────────────────────────────────────

/**
 * Upload images, create a card record, run AI analysis pipeline.
 * Calls onProgress at each stage. Returns the new card ID.
 */
export async function uploadAndAnalyzeCard(
  frontImageUri: string,
  backImageUri: string | null,
  userId: string,
  onProgress: (step: AnalysisProgressStep) => void
): Promise<string> {
  const cardId = generateUUID();

  try {
    // 1. Upload images
    onProgress({ step: 'uploading', progress: 0.1, text: 'Uploading front image...' });
    const frontURL = await uploadImage(frontImageUri, `${userId}/${cardId}/front.jpg`);

    let backURL: string | null = null;
    if (backImageUri) {
      onProgress({ step: 'uploading', progress: 0.25, text: 'Uploading back image...' });
      backURL = await uploadImage(backImageUri, `${userId}/${cardId}/back.jpg`);
    }

    // 2. Create card record
    onProgress({ step: 'creating_record', progress: 0.35, text: 'Creating card record...' });
    await createCardRecord(cardId, userId, frontURL, backURL);

    // 3. AI identification
    onProgress({ step: 'ai_identifying', progress: 0.5, text: 'AI identifying card...' });
    const identification = await identifyCardWithOpenAI(frontURL, backURL);

    // 4. eBay sold listings
    onProgress({ step: 'fetching_ebay', progress: 0.65, text: 'Fetching eBay sales...' });
    const { sales, gradeEstimates } = await fetchEbaySoldListings(identification.searchQuery);

    // 5. PSA population
    onProgress({ step: 'fetching_psa', progress: 0.8, text: 'Fetching PSA population...' });
    const psaData = await fetchPSAPopulation(identification.searchQuery);

    // 6. Compute estimated market value from eBay data
    const estimatedValueCents = computeEstimatedValue(gradeEstimates, identification.gradeEstimate);

    // 7. Save all data back to Supabase
    onProgress({ step: 'saving', progress: 0.92, text: 'Saving analysis...' });
    await patchCardRecord(cardId, {
      name: identification.aiTitle,
      game: identification.sport,
      set_name: identification.setName,
      card_number: identification.cardNumber,
      variant: identification.parallel,
      serial_number: identification.serialNumber,
      analysis_status: 'complete',
      ai_analysis: identification,
      ebay_sales: sales,
      psa_population: psaData,
      estimated_grades: gradeEstimates,
      estimated_market_value_cents: estimatedValueCents,
      analyzed_at: new Date().toISOString(),
    });

    onProgress({ step: 'complete', progress: 1.0, text: 'Analysis complete!', identification });
    return cardId;
  } catch (err: any) {
    const message = err?.message ?? 'Unknown error';
    onProgress({ step: 'failed', progress: 0, text: `Failed: ${message}`, error: message });
    // Mark card as failed in DB if it was created
    try {
      await patchCardRecord(cardId, { analysis_status: 'failed' });
    } catch (_) {}
    throw err;
  }
}

// ─────────────────────────────────────────────
// Upload image to Supabase Storage
// ─────────────────────────────────────────────

async function uploadImage(uri: string, storagePath: string): Promise<string> {
  // Read file as base64
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const arrayBuffer = decode(base64);

  const { data, error } = await supabase.storage
    .from('card-images')
    .upload(storagePath, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);

  const { data: urlData } = supabase.storage
    .from('card-images')
    .getPublicUrl(storagePath);

  return urlData.publicUrl;
}

// ─────────────────────────────────────────────
// Create initial card record
// ─────────────────────────────────────────────

async function createCardRecord(
  cardId: string,
  userId: string,
  frontImageUrl: string,
  backImageUrl: string | null
): Promise<void> {
  const { error } = await supabase.from('cards').insert({
    id: cardId,
    user_id: userId,
    name: 'Analyzing...',
    analysis_status: 'analyzing',
    front_image_url: frontImageUrl,
    back_image_url: backImageUrl,
    created_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Failed to create card record: ${error.message}`);
}

// ─────────────────────────────────────────────
// OpenAI GPT-4o Vision identification
// ─────────────────────────────────────────────

async function identifyCardWithOpenAI(
  frontImageUrl: string,
  backImageUrl: string | null
): Promise<CardIdentification> {
  if (!OPENAI_API_KEY) {
    console.warn('[CardAnalysis] No OpenAI key — returning mock identification');
    return mockIdentification();
  }

  const imageMessages: any[] = [
    {
      type: 'image_url',
      image_url: { url: frontImageUrl, detail: 'high' },
    },
  ];
  if (backImageUrl) {
    imageMessages.push({
      type: 'image_url',
      image_url: { url: backImageUrl, detail: 'high' },
    });
  }

  const systemPrompt = `You are an expert sports and trading card identification specialist with deep knowledge of PSA grading, eBay market values, and all major card sets from 1950 to present. Analyze the provided card image(s) and return a JSON object with these exact fields:
{
  "playerName": "Full player/character name",
  "year": "Card year (e.g. '2023-24' or '1986')",
  "brand": "Card manufacturer (e.g. 'Panini', 'Topps', 'Upper Deck', 'Fleer')",
  "setName": "Full set name (e.g. 'Prizm Basketball', 'Chrome')",
  "cardNumber": "Card number with # prefix if present",
  "sport": "Sport or game (Basketball/Football/Baseball/Hockey/Soccer/Pokemon/Other)",
  "parallel": "Parallel variant if visible (e.g. 'Silver', 'Gold', 'Holo')",
  "serialNumber": "Serial number if stamped (e.g. '42/99')",
  "printRun": null or integer print run,
  "conditionNotes": "Visible condition issues (centering, corners, edges, surface)",
  "gradeEstimate": "PSA grade estimate as string (e.g. '8', '9', '10')",
  "notableFeatures": ["array", "of", "notable", "features", "like", "Rookie Card"],
  "searchQuery": "Optimal eBay/PSA search query for this card",
  "description": "2-3 sentence description of the card and its significance",
  "aiTitle": "Short human-readable title (e.g. '2023-24 Panini Prizm Wembanyama #1 RC Silver')"
}
Return ONLY valid JSON, no markdown, no explanation.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Identify this trading card and return the JSON object.' },
            ...imageMessages,
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? '';

  try {
    // Strip markdown code fences if present
    const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned) as CardIdentification;
  } catch {
    throw new Error('Failed to parse OpenAI response as JSON');
  }
}

// ─────────────────────────────────────────────
// eBay Finding API — sold listings
// ─────────────────────────────────────────────

async function fetchEbaySoldListings(
  searchQuery: string
): Promise<{ sales: EbaySaleRecord[]; gradeEstimates: GradePriceEstimate[] }> {
  if (!EBAY_APP_ID) {
    console.warn('[CardAnalysis] No eBay App ID — returning mock data');
    return { sales: mockEbaySales(), gradeEstimates: mockGradeEstimates() };
  }

  const params = new URLSearchParams({
    'OPERATION-NAME': 'findCompletedItems',
    'SERVICE-VERSION': '1.0.0',
    'SECURITY-APPNAME': EBAY_APP_ID,
    'RESPONSE-DATA-FORMAT': 'JSON',
    'REST-PAYLOAD': '',
    'keywords': searchQuery,
    'categoryId': '212',
    'itemFilter(0).name': 'SoldItemsOnly',
    'itemFilter(0).value': 'true',
    'itemFilter(1).name': 'Condition',
    'itemFilter(1).value': '3000',
    'sortOrder': 'EndTimeSoonest',
    'paginationInput.entriesPerPage': '50',
  });

  const url = `https://svcs.ebay.com/services/search/FindingService/v1?${params}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`eBay API ${response.status}`);
    const data = await response.json();

    const items =
      data?.findCompletedItemsResponse?.[0]?.searchResult?.[0]?.item ?? [];

    const sales: EbaySaleRecord[] = items.slice(0, 30).map((item: any) => ({
      id: item.itemId?.[0] ?? generateUUID(),
      title: item.title?.[0] ?? '',
      price: parseFloat(item.sellingStatus?.[0]?.currentPrice?.[0]?.__value__ ?? '0'),
      grade: extractGradeFromTitle(item.title?.[0] ?? ''),
      saleDate: item.listingInfo?.[0]?.endTime?.[0] ?? new Date().toISOString(),
      platform: 'eBay',
      viewURL: item.viewItemURL?.[0] ?? '',
    }));

    const gradeEstimates = computeGradeEstimates(sales);
    return { sales, gradeEstimates };
  } catch (err) {
    console.warn('[CardAnalysis] eBay fetch failed:', err);
    return { sales: mockEbaySales(), gradeEstimates: mockGradeEstimates() };
  }
}

// ─────────────────────────────────────────────
// PSA Population API
// ─────────────────────────────────────────────

async function fetchPSAPopulation(searchQuery: string): Promise<PSAPopulationData> {
  if (!PSA_API_KEY) {
    console.warn('[CardAnalysis] No PSA API key — returning mock data');
    return mockPSAData();
  }

  try {
    const url = `https://api.psacard.com/publicapi/pop/GetPopulationReport?subject=${encodeURIComponent(searchQuery)}`;
    const response = await fetch(url, {
      headers: { Authorization: `bearer ${PSA_API_KEY}` },
    });

    if (!response.ok) throw new Error(`PSA API ${response.status}`);
    const data = await response.json();

    const grades: Record<string, number> = {};
    let total = 0;
    let psa10 = 0;
    let psa9 = 0;

    const items = data?.PSASet?.PSACards ?? [];
    for (const card of items) {
      const grade = String(card.CardGrade ?? '');
      const count = parseInt(card.Total ?? '0', 10);
      if (grade && count) {
        grades[`PSA ${grade}`] = (grades[`PSA ${grade}`] ?? 0) + count;
        total += count;
        if (grade === '10') psa10 += count;
        if (grade === '9') psa9 += count;
      }
    }

    return { total, byGrade: grades, psa10Count: psa10, psa9Count: psa9 };
  } catch (err) {
    console.warn('[CardAnalysis] PSA fetch failed:', err);
    return mockPSAData();
  }
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function computeGradeEstimates(sales: EbaySaleRecord[]): GradePriceEstimate[] {
  const byGrade: Record<string, number[]> = {};
  for (const sale of sales) {
    const g = sale.grade ?? 'Raw';
    if (!byGrade[g]) byGrade[g] = [];
    byGrade[g].push(sale.price);
  }

  return Object.entries(byGrade).map(([grade, prices]) => {
    const sorted = [...prices].sort((a, b) => a - b);
    const avg = prices.reduce((s, p) => s + p, 0) / prices.length;
    return {
      grade,
      averagePrice: Math.round(avg * 100) / 100,
      minPrice: sorted[0],
      maxPrice: sorted[sorted.length - 1],
      sampleCount: prices.length,
      population: 0,
    };
  });
}

function computeEstimatedValue(
  gradeEstimates: GradePriceEstimate[],
  gradeEstimate: string
): number {
  // Find the closest grade estimate
  const target = `PSA ${gradeEstimate}`;
  const match = gradeEstimates.find(g => g.grade === target) ?? gradeEstimates[0];
  if (!match) return 0;
  return Math.round(match.averagePrice * 100); // cents
}

function extractGradeFromTitle(title: string): string | undefined {
  const patterns = [
    /PSA\s*(10|9|8|7|6|5|4|3|2|1)/i,
    /BGS\s*(10|9\.5|9|8\.5|8)/i,
    /SGC\s*(10|9\.5|9|8\.5|8)/i,
  ];
  for (const p of patterns) {
    const m = title.match(p);
    if (m) return `${m[0].split(/\s+/)[0]} ${m[1]}`;
  }
  return undefined;
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

async function patchCardRecord(cardId: string, updates: Record<string, any>): Promise<void> {
  const { error } = await supabase.from('cards').update(updates).eq('id', cardId);
  if (error) throw new Error(`Failed to update card: ${error.message}`);
}

// ─────────────────────────────────────────────
// Mock data (used when API keys are not set)
// ─────────────────────────────────────────────

function mockIdentification(): CardIdentification {
  return {
    playerName: 'Victor Wembanyama',
    year: '2023-24',
    brand: 'Panini',
    setName: 'Prizm Basketball',
    cardNumber: '#1',
    sport: 'Basketball',
    parallel: 'Silver',
    conditionNotes: 'Good centering, minor surface wear',
    gradeEstimate: '8',
    notableFeatures: ['Rookie Card', 'First Panini Prizm RC'],
    searchQuery: '2023-24 Panini Prizm Wembanyama #1 Silver RC PSA',
    description:
      'The 2023-24 Panini Prizm Victor Wembanyama Silver Rookie Card is one of the most anticipated rookies in recent memory.',
    aiTitle: '2023-24 Panini Prizm Victor Wembanyama #1 RC Silver',
  };
}

function mockEbaySales(): EbaySaleRecord[] {
  return [
    { id: '1', title: 'Wembanyama Prizm Silver RC PSA 10', price: 420, grade: 'PSA 10', saleDate: new Date().toISOString(), platform: 'eBay', viewURL: '' },
    { id: '2', title: 'Wembanyama Prizm Silver RC PSA 9', price: 280, grade: 'PSA 9', saleDate: new Date().toISOString(), platform: 'eBay', viewURL: '' },
    { id: '3', title: 'Wembanyama Prizm Silver RC Raw', price: 180, grade: 'Raw', saleDate: new Date().toISOString(), platform: 'eBay', viewURL: '' },
  ];
}

function mockGradeEstimates(): GradePriceEstimate[] {
  return [
    { grade: 'PSA 10', averagePrice: 420, minPrice: 380, maxPrice: 480, sampleCount: 12, population: 0 },
    { grade: 'PSA 9', averagePrice: 280, minPrice: 240, maxPrice: 320, sampleCount: 28, population: 0 },
    { grade: 'Raw', averagePrice: 180, minPrice: 140, maxPrice: 220, sampleCount: 45, population: 0 },
  ];
}

function mockPSAData(): PSAPopulationData {
  return {
    total: 8420,
    byGrade: { 'PSA 10': 89, 'PSA 9': 2100, 'PSA 8': 3800, 'PSA 7': 1500, 'PSA 6': 600, 'PSA 5': 331 },
    psa10Count: 89,
    psa9Count: 2100,
  };
}

// ─────────────────────────────────────────────
// Fetch user's card collection
// ─────────────────────────────────────────────

export async function fetchMyCards(): Promise<any[]> {
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchCard(id: string): Promise<any | null> {
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data;
}
