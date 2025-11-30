import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          phone: string
          address: string
          user_type: 'donor' | 'recipient' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          phone: string
          address: string
          user_type: 'donor' | 'recipient' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          phone?: string
          address?: string
          user_type?: 'donor' | 'recipient' | 'admin'
          updated_at?: string
        }
      }
      medicines: {
        Row: {
          id: string
          name: string
          description: string
          quantity: number
          expiry_date: string
          donor_id: string
          status: 'available' | 'reserved' | 'donated'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          quantity: number
          expiry_date: string
          donor_id: string
          status?: 'available' | 'reserved' | 'donated'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          quantity?: number
          expiry_date?: string
          status?: 'available' | 'reserved' | 'donated'
          updated_at?: string
        }
      }
      requests: {
        Row: {
          id: string
          medicine_id: string
          requester_id: string
          quantity_requested: number
          status: 'pending' | 'approved' | 'rejected' | 'completed'
          message: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          medicine_id: string
          requester_id: string
          quantity_requested: number
          status?: 'pending' | 'approved' | 'rejected' | 'completed'
          message?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          quantity_requested?: number
          status?: 'pending' | 'approved' | 'rejected' | 'completed'
          message?: string
          updated_at?: string
        }
      }
    }
  }
}