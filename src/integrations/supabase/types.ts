export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      boost_payments: {
        Row: {
          amount: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          plan: string
          reference: string
          status: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          plan: string
          reference: string
          status?: string
          worker_id: string
        }
        Update: {
          amount?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          plan?: string
          reference?: string
          status?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "boost_payments_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          featured_price: number | null
          id: number
          payment_instructions: string
          premium_price: number | null
          support_contact: string
        }
        ComputedFields: never
        Insert: {
          featured_price?: number | null
          id?: number
          payment_instructions?: string
          premium_price?: number | null
          support_contact?: string
        }
        Update: {
          featured_price?: number | null
          id?: number
          payment_instructions?: string
          premium_price?: number | null
          support_contact?: string
        }
        Relationships: []
      }
      inbox: {
        Row: {
          contact: string
          created_at: string
          id: string
          kind: string
          message: string
          name: string
          status: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact: string
          created_at?: string
          id?: string
          kind: string
          message: string
          name: string
          status?: string
          worker_id?: string | null
        }
        Update: {
          contact?: string
          created_at?: string
          id?: string
          kind?: string
          message?: string
          name?: string
          status?: string
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inbox_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_events: {
        Row: {
          actor_type: string
          created_at: string
          id: string
          interview_id: string
          kind: string
          note: string
        }
        ComputedFields: never
        Insert: {
          actor_type: string
          created_at?: string
          id?: string
          interview_id: string
          kind: string
          note?: string
        }
        Update: {
          actor_type?: string
          created_at?: string
          id?: string
          interview_id?: string
          kind?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_events_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interview_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_notifications: {
        Row: {
          created_at: string
          dedupe_key: string
          id: string
          interview_id: string
          kind: string
          message: string
          recipient_id: string
          recipient_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          id?: string
          interview_id: string
          kind: string
          message: string
          recipient_id: string
          recipient_type: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          id?: string
          interview_id?: string
          kind?: string
          message?: string
          recipient_id?: string
          recipient_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_notifications_interview_id_fkey"
            columns: ["interview_id"]
            isOneToOne: false
            referencedRelation: "interview_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_requests: {
        Row: {
          accepted_at: string | null
          cancelled_at: string | null
          completed_at: string | null
          contact: string
          created_at: string
          duration_minutes: number
          employer_id: string | null
          employer_name: string
          id: string
          interview_type: string
          message: string
          outcome: string | null
          outcome_notes: string
          preferred_date: string
          proposed_by: string | null
          report_reason: string
          report_resolved_at: string | null
          reported_at: string | null
          reported_by: string | null
          revision: number
          room_name: string | null
          starts_at: string | null
          status: string
          updated_at: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          contact: string
          created_at?: string
          duration_minutes?: number
          employer_id?: string | null
          employer_name: string
          id?: string
          interview_type?: string
          message?: string
          outcome?: string | null
          outcome_notes?: string
          preferred_date: string
          proposed_by?: string | null
          report_reason?: string
          report_resolved_at?: string | null
          reported_at?: string | null
          reported_by?: string | null
          revision?: number
          room_name?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          worker_id: string
        }
        Update: {
          accepted_at?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          contact?: string
          created_at?: string
          duration_minutes?: number
          employer_id?: string | null
          employer_name?: string
          id?: string
          interview_type?: string
          message?: string
          outcome?: string | null
          outcome_notes?: string
          preferred_date?: string
          proposed_by?: string | null
          report_reason?: string
          report_resolved_at?: string | null
          reported_at?: string | null
          reported_by?: string | null
          revision?: number
          room_name?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_requests_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      submission_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      worker_private: {
        Row: {
          consent_at: string
          cv_path: string | null
          reference_notes: string
          review_note: string
          token_hash: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          consent_at?: string
          cv_path?: string | null
          reference_notes?: string
          review_note?: string
          token_hash: string
          worker_id: string
        }
        Update: {
          consent_at?: string
          cv_path?: string | null
          reference_notes?: string
          review_note?: string
          token_hash?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_private_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: true
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      workers: {
        Row: {
          auth_user_id: string | null
          arrangement: string
          availability: string
          boost_expires_at: string | null
          category: string
          city: string
          created_at: string
          experience: number
          id: string
          intro: string
          listing: string
          name: string
          phone: string
          photo_path: string
          salary: number
          status: string
          suburb: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          arrangement: string
          availability: string
          boost_expires_at?: string | null
          category: string
          city: string
          created_at?: string
          experience: number
          id?: string
          intro: string
          listing?: string
          name: string
          phone: string
          photo_path: string
          salary: number
          status?: string
          suburb: string
        }
        Update: {
          auth_user_id?: string | null
          arrangement?: string
          availability?: string
          boost_expires_at?: string | null
          category?: string
          city?: string
          created_at?: string
          experience?: number
          id?: string
          intro?: string
          listing?: string
          name?: string
          phone?: string
          photo_path?: string
          salary?: number
          status?: string
          suburb?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_legacy_interview_status: {
        Args: { _admin: string; _id: string; _status: string }
        Returns: undefined
      }
      apply_interview_action: {
        Args: {
          _action: string
          _actor: string
          _actor_id: string
          _id: string
          _payload?: Json
        }
        Returns: {
          accepted_at: string | null
          cancelled_at: string | null
          completed_at: string | null
          contact: string
          created_at: string
          duration_minutes: number
          employer_id: string | null
          employer_name: string
          id: string
          interview_type: string
          message: string
          outcome: string | null
          outcome_notes: string
          preferred_date: string
          proposed_by: string | null
          report_reason: string
          report_resolved_at: string | null
          reported_at: string | null
          reported_by: string | null
          revision: number
          room_name: string | null
          starts_at: string | null
          status: string
          updated_at: string
          worker_id: string
        }
        SetofOptions: {
          from: "*"
          to: "interview_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      consume_submission: {
        Args: { _key: string; _limit: number }
        Returns: boolean
      }
      decide_payment: {
        Args: { _confirm: boolean; _id: string }
        Returns: undefined
      }
      end_boost: { Args: { _worker: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      interview_due_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
