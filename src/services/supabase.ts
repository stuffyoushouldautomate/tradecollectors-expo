import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// These should be in a .env file in production
const supabaseUrl = 'https://jekpvqacecqnflweqmre.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impla3B2cWFjZWNxbmZsd2VxbXJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYzMzg1NzksImV4cCI6MjA2MTkxNDU3OX0.zxx7dD1Q-3EQXUMnxnCF8dkJ2WMy1svJ2ERUOGfB5dg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
