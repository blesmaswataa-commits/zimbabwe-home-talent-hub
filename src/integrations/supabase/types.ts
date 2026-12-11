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
          launch_date: string
          launch_promo_enabled: boolean
          payment_instructions: string
          premium_price: number | null
          support_contact: string
        }
        ComputedFields: never
        Insert: {
          featured_price?: number | null
          id?: number
          launch_date?: string
          launch_promo_enabled?: boolean
          payment_instructions?: string
          premium_price?: number | null
          support_contact?: string
        }
        Update: {
          featured_price?: number | null
          id?: number
          launch_date?: string
          launch_promo_enabled?: boolean
          payment_instructions?: string
          premium_price?: number | null
          support_contact?: string
        }
        Relationships: []
      }
      business_subscriptions: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          order_id: string
          plan_code: string
          product_id: string
          starts_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          order_id: string
          plan_code: string
          product_id: string
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          order_id?: string
          plan_code?: string
          product_id?: string
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_subscriptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "monetization_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
        ]
      }
      homestaff_ai_operations_log: {
        Row: {
          action_taken: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          operation_type: string
          reasons: NonNullable<Json>
          recommendation: string
          run_id: string
          severity: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          operation_type: string
          reasons?: NonNullable<Json>
          recommendation: string
          run_id: string
          severity: string
        }
        Update: {
          action_taken?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          operation_type?: string
          reasons?: NonNullable<Json>
          recommendation?: string
          run_id?: string
          severity?: string
        }
        Relationships: []
      }
      homestaff_profiles: {
        Row: {
          account_types: string[]
          business_description: string | null
          business_logo_path: string | null
          business_name: string | null
          city: string | null
          created_at: string
          display_name: string
          is_public: boolean
          phone: string | null
          profile_photo_path: string | null
          suburb: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_types?: string[]
          business_description?: string | null
          business_logo_path?: string | null
          business_name?: string | null
          city?: string | null
          created_at?: string
          display_name?: string
          is_public?: boolean
          phone?: string | null
          profile_photo_path?: string | null
          suburb?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_types?: string[]
          business_description?: string | null
          business_logo_path?: string | null
          business_name?: string | null
          city?: string | null
          created_at?: string
          display_name?: string
          is_public?: boolean
          phone?: string | null
          profile_photo_path?: string | null
          suburb?: string | null
          updated_at?: string
          user_id?: string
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
          action: string | null
          actor_id: string | null
          actor_role: string | null
          actor_type: string
          created_at: string
          details: NonNullable<Json>
          id: string
          interview_id: string
          kind: string
          note: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          actor_id?: string | null
          actor_role?: string | null
          actor_type?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          interview_id: string
          kind?: string
          note?: string
        }
        Update: {
          action?: string | null
          actor_id?: string | null
          actor_role?: string | null
          actor_type?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          interview_id?: string
          kind?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_events_request_id_fkey"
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
          notification_type: string | null
          read_at: string | null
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
          message?: string
          notification_type?: string | null
          read_at?: string | null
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
          notification_type?: string | null
          read_at?: string | null
          recipient_id?: string
          recipient_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_notifications_request_id_fkey"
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
      job_applications: {
        Row: {
          applicant_id: string
          cover_message: string
          created_at: string
          employer_note: string
          id: string
          job_id: string
          status: string
          updated_at: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_id: string
          cover_message?: string
          created_at?: string
          employer_note?: string
          id?: string
          job_id: string
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Update: {
          applicant_id?: string
          cover_message?: string
          created_at?: string
          employer_note?: string
          id?: string
          job_id?: string
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      job_notifications: {
        Row: {
          application_id: string | null
          created_at: string
          id: string
          job_id: string | null
          kind: string
          message: string
          read_at: string | null
          recipient_id: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          kind: string
          message: string
          read_at?: string | null
          recipient_id: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          kind?: string
          message?: string
          read_at?: string | null
          recipient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_notifications_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "job_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_notifications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      job_post_likes: {
        Row: {
          created_at: string
          job_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          job_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          job_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_post_likes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      job_post_saves: {
        Row: {
          created_at: string
          job_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          job_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          job_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_post_saves_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      job_post_views: {
        Row: {
          created_at: string
          id: string
          job_id: string
          viewer_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          viewer_key: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          viewer_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_post_views_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      job_posts: {
        Row: {
          admin_note: string
          application_deadline: string | null
          approved_at: string | null
          arrangement: string
          category: string
          city: string
          created_at: string
          description: string
          employer_id: string
          employment_type: string
          id: string
          requirements: string
          salary_currency: string
          salary_max: number | null
          salary_min: number | null
          status: string
          suburb: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          application_deadline?: string | null
          approved_at?: string | null
          arrangement: string
          category: string
          city: string
          created_at?: string
          description: string
          employer_id: string
          employment_type?: string
          id?: string
          requirements?: string
          salary_currency?: string
          salary_max?: number | null
          salary_min?: number | null
          status?: string
          suburb: string
          title: string
          updated_at?: string
        }
        Update: {
          admin_note?: string
          application_deadline?: string | null
          approved_at?: string | null
          arrangement?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          employer_id?: string
          employment_type?: string
          id?: string
          requirements?: string
          salary_currency?: string
          salary_max?: number | null
          salary_min?: number | null
          status?: string
          suburb?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      message_thread_members: {
        Row: {
          archived_at: string | null
          joined_at: string
          last_read_at: string | null
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          joined_at?: string
          last_read_at?: string | null
          thread_id: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          joined_at?: string
          last_read_at?: string | null
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_thread_members_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          context_id: string | null
          context_type: string
          created_at: string
          created_by: string
          id: string
          last_message_at: string
          recipient_id: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          context_id?: string | null
          context_type?: string
          created_at?: string
          created_by: string
          id?: string
          last_message_at?: string
          recipient_id: string
          subject?: string
        }
        Update: {
          context_id?: string | null
          context_type?: string
          created_at?: string
          created_by?: string
          id?: string
          last_message_at?: string
          recipient_id?: string
          subject?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          sender_id: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          sender_id: string
          thread_id: string
        }
        Update: {
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          sender_id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      monetization_orders: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string
          currency: string
          customer_note: string | null
          id: string
          paid_at: string | null
          payment_method: string
          payment_reference: string | null
          payment_status: string
          product_code: string
          product_id: string
          product_name: string
          provider_transaction_id: string | null
          service_area: string
          target_id: string | null
          target_type: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string
          currency?: string
          customer_note?: string | null
          id?: string
          paid_at?: string | null
          payment_method: string
          payment_reference?: string | null
          payment_status?: string
          product_code: string
          product_id: string
          product_name: string
          provider_transaction_id?: string | null
          service_area: string
          target_id?: string | null
          target_type?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string
          currency?: string
          customer_note?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          product_code?: string
          product_id?: string
          product_name?: string
          provider_transaction_id?: string | null
          service_area?: string
          target_id?: string | null
          target_type?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monetization_orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
        ]
      }
      monetization_products: {
        Row: {
          created_at: string
          currency: string
          description: string
          display_order: number
          duration_days: number | null
          id: string
          is_active: boolean
          listing_limit: number | null
          name: string
          price: number
          product_code: string
          product_kind: string
          service_area: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          description?: string
          display_order?: number
          duration_days?: number | null
          id?: string
          is_active?: boolean
          listing_limit?: number | null
          name: string
          price: number
          product_code: string
          product_kind: string
          service_area: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string
          display_order?: number
          duration_days?: number | null
          id?: string
          is_active?: boolean
          listing_limit?: number | null
          name?: string
          price?: number
          product_code?: string
          product_kind?: string
          service_area?: string
          updated_at?: string
        }
        Relationships: []
      }
      monetization_promotions: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          order_id: string
          service_area: string
          starts_at: string
          status: string
          target_id: string
          target_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          order_id: string
          service_area: string
          starts_at: string
          status?: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          order_id?: string
          service_area?: string
          starts_at?: string
          status?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monetization_promotions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "monetization_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      service_listing_private: {
        Row: {
          contact_phone: string
          created_at: string
          listing_id: string
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_phone: string
          created_at?: string
          listing_id: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          contact_phone?: string
          created_at?: string
          listing_id?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_listing_private_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "service_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_listing_requests: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          id: string
          listing_id: string
          message: string
          owner_id: string
          owner_response: string | null
          party_size: number | null
          request_type: string
          requested_for: string | null
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          listing_id: string
          message: string
          owner_id: string
          owner_response?: string | null
          party_size?: number | null
          request_type: string
          requested_for?: string | null
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          listing_id?: string
          message?: string
          owner_id?: string
          owner_response?: string | null
          party_size?: number | null
          request_type?: string
          requested_for?: string | null
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_listing_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "service_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      service_listings: {
        Row: {
          admin_note: string | null
          approved_at: string | null
          city: string
          created_at: string
          description: string
          details: NonNullable<Json>
          id: string
          listing_type: string
          owner_id: string
          photo_paths: string[]
          price_label: string | null
          status: string
          suburb: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          approved_at?: string | null
          city: string
          created_at?: string
          description: string
          details?: NonNullable<Json>
          id?: string
          listing_type: string
          owner_id: string
          photo_paths?: string[]
          price_label?: string | null
          status?: string
          suburb?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          approved_at?: string | null
          city?: string
          created_at?: string
          description?: string
          details?: NonNullable<Json>
          id?: string
          listing_type?: string
          owner_id?: string
          photo_paths?: string[]
          price_label?: string | null
          status?: string
          suburb?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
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
      user_notifications: {
        Row: {
          actor_id: string | null
          body: string
          created_at: string
          id: string
          kind: string
          link: string
          read_at: string | null
          recipient_id: string
          related_id: string | null
          related_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind: string
          link?: string
          read_at?: string | null
          recipient_id: string
          related_id?: string | null
          related_type?: string | null
          title: string
        }
        Update: {
          actor_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind?: string
          link?: string
          read_at?: string | null
          recipient_id?: string
          related_id?: string | null
          related_type?: string | null
          title?: string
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
      worker_moderation_events: {
        Row: {
          admin_id: string
          created_at: string
          id: string
          new_status: string
          note: string
          previous_status: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string
          id?: string
          new_status: string
          note?: string
          previous_status: string
          worker_id: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          id?: string
          new_status?: string
          note?: string
          previous_status?: string
          worker_id?: string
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
      worker_profile_claim_requests: {
        Row: {
          admin_note: string
          claimant_id: string
          contact_phone: string
          created_at: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          verification_note: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          claimant_id: string
          contact_phone: string
          created_at?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          verification_note: string
          worker_id: string
        }
        Update: {
          admin_note?: string
          claimant_id?: string
          contact_phone?: string
          created_at?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          verification_note?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_profile_claim_requests_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      workers: {
        Row: {
          age: number | null
          arrangement: string
          auth_user_id: string | null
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
          age?: number | null
          arrangement: string
          auth_user_id?: string | null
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
          age?: number | null
          arrangement?: string
          auth_user_id?: string | null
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
      homestaff_public_profiles: {
        Row: {
          account_types: string[] | null
          business_description: string | null
          business_logo_path: string | null
          business_name: string | null
          city: string | null
          display_name: string | null
          profile_photo_path: string | null
          suburb: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_types?: string[] | null
          business_description?: string | null
          business_logo_path?: string | null
          business_name?: string | null
          city?: string | null
          display_name?: string | null
          profile_photo_path?: string | null
          suburb?: string | null
          user_id?: string | null
        }
        Update: {
          account_types?: string[] | null
          business_description?: string | null
          business_logo_path?: string | null
          business_name?: string | null
          city?: string | null
          display_name?: string | null
          profile_photo_path?: string | null
          suburb?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_legacy_interview_status: {
        Args: { _admin: string; _id: string; _status: string }
        Returns: undefined
      }
      admin_moderate_worker: {
        Args: { _new_status: string; _note: string; _worker_id: string }
        Returns: string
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
      homestaff_admin_review_monetization_order: {
        Args: { _admin_note?: string; _decision: string; _order_id: string }
        Returns: undefined
      }
      homestaff_admin_job_posts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      homestaff_create_job_post: {
        Args: {
          _application_deadline: string
          _arrangement: string
          _category: string
          _city: string
          _description: string
          _employer_id: string
          _employment_type: string
          _requirements: string
          _salary_currency: string
          _salary_max: number
          _salary_min: number
          _suburb: string
          _title: string
        }
        Returns: string
      }
      homestaff_job_interaction_state: {
        Args: { _job_id: string; _user_id: string }
        Returns: Json
      }
      homestaff_moderate_job_post: {
        Args: { _admin_note: string; _job_id: string; _status: string }
        Returns: boolean
      }
      homestaff_moderate_service_listing: {
        Args: { _admin_note?: string; _listing_id: string; _status: string }
        Returns: {
          admin_note: string | null
          approved_at: string | null
          city: string
          created_at: string
          description: string
          details: NonNullable<Json>
          id: string
          listing_type: string
          owner_id: string
          photo_paths: string[]
          price_label: string | null
          status: string
          suburb: string | null
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_listings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      homestaff_my_job_applications: {
        Args: { _user_id: string }
        Returns: Json
      }
      homestaff_my_job_posts: { Args: { _employer_id: string }; Returns: Json }
      homestaff_my_saved_jobs: { Args: { _user_id: string }; Returns: Json }
      homestaff_public_job_posts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      homestaff_record_job_view: {
        Args: { _job_id: string; _viewer_key: string }
        Returns: boolean
      }
      homestaff_review_worker_profile_claim: {
        Args: { _admin_note?: string; _claim_id: string; _decision: string }
        Returns: undefined
      }
      homestaff_submit_job_application: {
        Args: {
          _applicant_id: string
          _cover_message: string
          _job_id: string
          _worker_id: string
        }
        Returns: string
      }
      homestaff_toggle_job_like: {
        Args: { _job_id: string; _user_id: string }
        Returns: boolean
      }
      homestaff_toggle_job_save: {
        Args: { _job_id: string; _user_id: string }
        Returns: boolean
      }
      homestaff_update_job_application: {
        Args: {
          _application_id: string
          _employer_id: string
          _employer_note: string
          _status: string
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
