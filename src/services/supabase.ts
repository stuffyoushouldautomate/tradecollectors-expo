import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// These should be in a .env file in production
const supabaseUrl = 'https://djigxtapyhjrxbheblez.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRqaWd4dGFweWhqcnhiaGVibGV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5OTY1ODgsImV4cCI6MjA5MDU3MjU4OH0.W_x5JMxG7_d6YtDcylrc4SkYKfrx-gUIYA1Eu0VtdHo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
