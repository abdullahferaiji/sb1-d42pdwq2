import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Member {
  id: string;
  national_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  membership_start: string;
  membership_end: string;
  status: 'active' | 'expired' | 'pending';
  created_at: string;
  updated_at: string;
}

export interface RenewalRequest {
  id: string;
  member_id: string;
  national_id: string;
  receipt_url: string;
  status: 'pending' | 'approved' | 'rejected';
  request_date: string;
  processed_date: string | null;
  notes: string | null;
}
