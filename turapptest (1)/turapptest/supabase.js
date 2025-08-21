import 'react-native-get-random-values';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const { supabaseUrl, supabaseAnonKey } =
  Constants.expoConfig?.extra || Constants.manifest?.extra || {};

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase keys mangler i app.json → expo.extra');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
});
export default supabase;
