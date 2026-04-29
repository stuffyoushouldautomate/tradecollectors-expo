// WordPress REST API service for insights.tradecollectors.com
// Category IDs: 6 = Auctions/eBay, 343 = Card Shops
// Custom post type: tc_show = Card Shows

const BASE_URL = 'https://insights.tradecollectors.com/wp-json/wp/v2';

export interface WPPost {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  featured_media: number;
  categories: number[];
  tags: number[];
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url?: string }>;
    author?: Array<{ name?: string }>;
  };
  // Enriched fields
  featuredImageURL?: string;
  categoryNames?: string[];
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
}

const stripHtml = (html: string): string =>
  html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#8217;/g, "'").replace(/&#8216;/g, "'")
      .replace(/&#8220;/g, '"').replace(/&#8221;/g, '"')
      .trim();

const enrichPost = (post: WPPost): WPPost => ({
  ...post,
  title: { rendered: stripHtml(post.title.rendered) },
  excerpt: { rendered: stripHtml(post.excerpt.rendered) },
  featuredImageURL: post._embedded?.['wp:featuredmedia']?.[0]?.source_url,
});

const fetchJSON = async <T>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export const WordPressService = {
  // Market Insights — all posts except Auctions (cat 6)
  async fetchMarketInsights(perPage = 15): Promise<WPPost[]> {
    const posts = await fetchJSON<WPPost[]>(
      `${BASE_URL}/posts?per_page=${perPage}&categories_exclude=6&_embed=1`
    );
    return posts.map(enrichPost);
  },

  // Card Shops — category 343
  async fetchShops(perPage = 20): Promise<WPPost[]> {
    const posts = await fetchJSON<WPPost[]>(
      `${BASE_URL}/posts?per_page=${perPage}&categories=343&_embed=1`
    );
    return posts.map(enrichPost);
  },

  // Card Shows — custom post type tc_show
  async fetchShows(perPage = 20): Promise<WPPost[]> {
    try {
      const posts = await fetchJSON<WPPost[]>(
        `${BASE_URL}/tc_show?per_page=${perPage}&_embed=1`
      );
      return posts.map(enrichPost);
    } catch {
      return [];
    }
  },

  // eBay Activity — Auctions category (cat 6)
  async fetchEbayActivity(perPage = 20): Promise<WPPost[]> {
    const posts = await fetchJSON<WPPost[]>(
      `${BASE_URL}/posts?per_page=${perPage}&categories=6&_embed=1`
    );
    return posts.map(enrichPost);
  },

  // All categories
  async fetchCategories(): Promise<WPCategory[]> {
    return fetchJSON<WPCategory[]>(`${BASE_URL}/categories?per_page=100`);
  },
};
