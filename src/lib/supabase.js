import { createClient } from '@supabase/supabase-js';

/**
 * Duplex AI Backend Services (Supabase)
 * Handles Auth, Subscriptions, and User Profiles.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase configuration missing and will be required for monetization features.");
}

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co", 
  supabaseAnonKey || "placeholder-key"
);

/**
 * Helper to check if a user is subscribed.
 * In a real app, this would query a 'subscriptions' table.
 */
export const checkSubscriptionStatus = async (userId) => {
  if (!userId) return false;
  
  const { data, error } = await supabase
    .from('profiles')
    .select('is_subscribed')
    .eq('id', userId)
    .single();

  if (error) {
    console.error("Error checking subscription:", error);
    return false;
  }
  
  return data?.is_subscribed || false;
};
