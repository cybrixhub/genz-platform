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
      account_private: {
        Row: {
          birth_year: number
          created_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_year: number
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          birth_year?: number
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_private_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: number
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: never
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          description: string
          icon: string
          id: string
          letter: string
          name: string
          short_name: string
          slug: string
          sort_order: number
          tone: Database["public"]["Enums"]["tone"]
        }
        ComputedFields: never
        Insert: {
          description?: string
          icon: string
          id?: string
          letter: string
          name: string
          short_name: string
          slug: string
          sort_order?: number
          tone: Database["public"]["Enums"]["tone"]
        }
        Update: {
          description?: string
          icon?: string
          id?: string
          letter?: string
          name?: string
          short_name?: string
          slug?: string
          sort_order?: number
          tone?: Database["public"]["Enums"]["tone"]
        }
        Relationships: []
      }
      discussions: {
        Row: {
          category_id: string
          id: string
          is_published: boolean
          last_activity_at: string
          mentor_joined: boolean
          participants: NonNullable<Json>
          reply_count: number
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          id?: string
          is_published?: boolean
          last_activity_at?: string
          mentor_joined?: boolean
          participants?: NonNullable<Json>
          reply_count?: number
          slug: string
          title: string
        }
        Update: {
          category_id?: string
          id?: string
          is_published?: boolean
          last_activity_at?: string
          mentor_joined?: boolean
          participants?: NonNullable<Json>
          reply_count?: number
          slug?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "discussions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discussions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      live_sessions: {
        Row: {
          category_id: string
          duration_minutes: number
          host_id: string
          id: string
          is_published: boolean
          slug: string
          starts_at: string
          title: string
          tone: Database["public"]["Enums"]["tone"]
        }
        ComputedFields: never
        Insert: {
          category_id: string
          duration_minutes: number
          host_id: string
          id?: string
          is_published?: boolean
          slug: string
          starts_at: string
          title: string
          tone?: Database["public"]["Enums"]["tone"]
        }
        Update: {
          category_id?: string
          duration_minutes?: number
          host_id?: string
          id?: string
          is_published?: boolean
          slug?: string
          starts_at?: string
          title?: string
          tone?: Database["public"]["Enums"]["tone"]
        }
        Relationships: [
          {
            foreignKeyName: "live_sessions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_sessions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_sessions_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_sessions_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      mentor_applications: {
        Row: {
          applicant_id: string
          category_ids: string[]
          created_at: string
          email: string | null
          facebook_url: string | null
          id: string
          instagram_url: string | null
          links: string[]
          other_url: string | null
          qualifications: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          statement: string
          status: Database["public"]["Enums"]["application_status"]
          tiktok_url: string | null
          title: string
          updated_at: string
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_id?: string
          category_ids?: string[]
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          links?: string[]
          other_url?: string | null
          qualifications: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          statement: string
          status?: Database["public"]["Enums"]["application_status"]
          tiktok_url?: string | null
          title: string
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          applicant_id?: string
          category_ids?: string[]
          created_at?: string
          email?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          links?: string[]
          other_url?: string | null
          qualifications?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          statement?: string
          status?: Database["public"]["Enums"]["application_status"]
          tiktok_url?: string | null
          title?: string
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentor_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_categories: {
        Row: {
          category_id: string
          mentor_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          mentor_id: string
        }
        Update: {
          category_id?: string
          mentor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_categories_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_categories_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      mentor_follows: {
        Row: {
          created_at: string
          mentor_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          mentor_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          mentor_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_follows_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_follows_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "mentor_follows_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_profiles: {
        Row: {
          created_at: string
          expertise: string[]
          intro: string
          is_listed: boolean
          profile_id: string
          qualifications: string
          slug: string
          title: string
          updated_at: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expertise?: string[]
          intro?: string
          is_listed?: boolean
          profile_id: string
          qualifications?: string
          slug: string
          title: string
          updated_at?: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          expertise?: string[]
          intro?: string
          is_listed?: boolean
          profile_id?: string
          qualifications?: string
          slug?: string
          title?: string
          updated_at?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "mentor_profiles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          question_id: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          kind: string
          question_id?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          question_id?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_question_fk"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["question_id"]
          },
          {
            foreignKeyName: "notifications_question_fk"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "my_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_question_fk"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_question_fk"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string
          handle: string | null
          id: string
          onboarded_at: string | null
          role: Database["public"]["Enums"]["user_role"]
          tone: Database["public"]["Enums"]["tone"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string
          handle?: string | null
          id: string
          onboarded_at?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          tone?: Database["public"]["Enums"]["tone"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string
          handle?: string | null
          id?: string
          onboarded_at?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          tone?: Database["public"]["Enums"]["tone"]
          updated_at?: string
        }
        Relationships: []
      }
      question_assignments: {
        Row: {
          admin_note: string | null
          assigned_by: string | null
          created_at: string
          decline_reason: string | null
          due_at: string | null
          id: string
          mentor_id: string
          question_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["assignment_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          assigned_by?: string | null
          created_at?: string
          decline_reason?: string | null
          due_at?: string | null
          id?: string
          mentor_id: string
          question_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["assignment_status"]
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          assigned_by?: string | null
          created_at?: string
          decline_reason?: string | null
          due_at?: string | null
          id?: string
          mentor_id?: string
          question_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["assignment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_assignments_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_assignments_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "question_assignments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["question_id"]
          },
          {
            foreignKeyName: "question_assignments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "my_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_assignments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_assignments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_messages: {
        Row: {
          audience: Database["public"]["Enums"]["message_audience"]
          body: string
          created_at: string
          id: string
          public_sender_id: string | null
          question_id: string
          sender_id: string
          sender_kind: Database["public"]["Enums"]["message_sender"]
        }
        ComputedFields: never
        Insert: {
          audience?: Database["public"]["Enums"]["message_audience"]
          body: string
          created_at?: string
          id?: string
          public_sender_id?: string | null
          question_id: string
          sender_id?: string
          sender_kind: Database["public"]["Enums"]["message_sender"]
        }
        Update: {
          audience?: Database["public"]["Enums"]["message_audience"]
          body?: string
          created_at?: string
          id?: string
          public_sender_id?: string | null
          question_id?: string
          sender_id?: string
          sender_kind?: Database["public"]["Enums"]["message_sender"]
        }
        Relationships: [
          {
            foreignKeyName: "question_messages_public_sender_id_fkey"
            columns: ["public_sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_messages_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["question_id"]
          },
          {
            foreignKeyName: "question_messages_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "my_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_messages_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_messages_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_status_history: {
        Row: {
          changed_by: string | null
          changed_by_kind: Database["public"]["Enums"]["status_actor"]
          created_at: string
          from_status: Database["public"]["Enums"]["question_status"] | null
          id: number
          public_changed_by: string | null
          question_id: string
          to_status: Database["public"]["Enums"]["question_status"]
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          changed_by_kind?: Database["public"]["Enums"]["status_actor"]
          created_at?: string
          from_status?: Database["public"]["Enums"]["question_status"] | null
          id?: never
          public_changed_by?: string | null
          question_id: string
          to_status: Database["public"]["Enums"]["question_status"]
        }
        Update: {
          changed_by?: string | null
          changed_by_kind?: Database["public"]["Enums"]["status_actor"]
          created_at?: string
          from_status?: Database["public"]["Enums"]["question_status"] | null
          id?: never
          public_changed_by?: string | null
          question_id?: string
          to_status?: Database["public"]["Enums"]["question_status"]
        }
        Relationships: [
          {
            foreignKeyName: "question_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_status_history_public_changed_by_fkey"
            columns: ["public_changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_status_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["question_id"]
          },
          {
            foreignKeyName: "question_status_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "my_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_status_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_status_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          attachment_path: string | null
          author_id: string
          body: string
          category_id: string
          code: string
          created_at: string
          due_at: string | null
          id: string
          is_anonymous: boolean
          is_hidden: boolean
          is_public: boolean
          lead_mentor_id: string | null
          preferred_mentor_id: string | null
          priority: Database["public"]["Enums"]["question_priority"]
          public_author_id: string | null
          search: unknown
          slug: string
          status: Database["public"]["Enums"]["question_status"]
          status_changed_at: string
          subcategory_id: string
          title: string
          updated_at: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          author_id?: string
          body?: string
          category_id: string
          code: string
          created_at?: string
          due_at?: string | null
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          is_public?: boolean
          lead_mentor_id?: string | null
          preferred_mentor_id?: string | null
          priority?: Database["public"]["Enums"]["question_priority"]
          public_author_id?: never
          search?: never
          slug: string
          status?: Database["public"]["Enums"]["question_status"]
          status_changed_at?: string
          subcategory_id: string
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          attachment_path?: string | null
          author_id?: string
          body?: string
          category_id?: string
          code?: string
          created_at?: string
          due_at?: string | null
          id?: string
          is_anonymous?: boolean
          is_hidden?: boolean
          is_public?: boolean
          lead_mentor_id?: string | null
          preferred_mentor_id?: string | null
          priority?: Database["public"]["Enums"]["question_priority"]
          public_author_id?: never
          search?: never
          slug?: string
          status?: Database["public"]["Enums"]["question_status"]
          status_changed_at?: string
          subcategory_id?: string
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "questions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_lead_mentor_id_fkey"
            columns: ["lead_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_lead_mentor_id_fkey"
            columns: ["lead_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "questions_preferred_mentor_id_fkey"
            columns: ["preferred_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_preferred_mentor_id_fkey"
            columns: ["preferred_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "questions_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: Database["public"]["Enums"]["report_reason"]
          reporter_id: string
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: Database["public"]["Enums"]["report_reason"]
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: Database["public"]["Enums"]["report_reason"]
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"]
          target_id?: string
          target_type?: Database["public"]["Enums"]["report_target"]
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_blocks: {
        Row: {
          body: string
          cta_href: string | null
          cta_label: string | null
          id: string
          is_published: boolean
          key: string
          label: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          cta_href?: string | null
          cta_label?: string | null
          id?: string
          is_published?: boolean
          key: string
          label: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string
          cta_href?: string | null
          cta_label?: string | null
          id?: string
          is_published?: boolean
          key?: string
          label?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_blocks_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subcategories: {
        Row: {
          category_id: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category_id: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          category_id?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          detail: string
          id: string
          is_published: boolean
          name: string
          quote: string
          sort_order: number
          tone: Database["public"]["Enums"]["tone"]
        }
        ComputedFields: never
        Insert: {
          detail?: string
          id?: string
          is_published?: boolean
          name: string
          quote: string
          sort_order?: number
          tone?: Database["public"]["Enums"]["tone"]
        }
        Update: {
          detail?: string
          id?: string
          is_published?: boolean
          name?: string
          quote?: string
          sort_order?: number
          tone?: Database["public"]["Enums"]["tone"]
        }
        Relationships: []
      }
      user_interests: {
        Row: {
          category_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_interests_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_interests_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      video_answers: {
        Row: {
          assignment_id: string | null
          created_at: string
          description: string
          duration_seconds: number | null
          id: string
          mentor_id: string
          published_at: string | null
          question_id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["video_status"]
          submitted_at: string | null
          title: string
          updated_at: string
          video_url: string | null
          view_count: number
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          id?: string
          mentor_id: string
          published_at?: string | null
          question_id: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["video_status"]
          submitted_at?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
          view_count?: number
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          id?: string
          mentor_id?: string
          published_at?: string | null
          question_id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["video_status"]
          submitted_at?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "video_answers_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "question_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_answers_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_answers_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "video_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["question_id"]
          },
          {
            foreignKeyName: "video_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "my_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_answers_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      video_bookmarks: {
        Row: {
          created_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id?: string
          video_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_bookmarks_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "video_answers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      category_directory: {
        Row: {
          description: string | null
          icon: string | null
          id: string | null
          letter: string | null
          mentor_count: number | null
          name: string | null
          question_count: number | null
          short_name: string | null
          slug: string | null
          sort_order: number | null
          subtopics: Json | null
          tone: Database["public"]["Enums"]["tone"] | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string | null
          letter?: string | null
          mentor_count?: never
          name?: string | null
          question_count?: never
          short_name?: string | null
          slug?: string | null
          sort_order?: number | null
          subtopics?: never
          tone?: Database["public"]["Enums"]["tone"] | null
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string | null
          letter?: string | null
          mentor_count?: never
          name?: string | null
          question_count?: never
          short_name?: string | null
          slug?: string | null
          sort_order?: number | null
          subtopics?: never
          tone?: Database["public"]["Enums"]["tone"] | null
        }
        Relationships: []
      }
      mentor_directory: {
        Row: {
          avatar_url: string | null
          category_slugs: string[] | null
          created_at: string | null
          expertise: string[] | null
          id: string | null
          intro: string | null
          name: string | null
          published_videos: number | null
          qualifications: string | null
          slug: string | null
          title: string | null
          tone: Database["public"]["Enums"]["tone"] | null
          verified: boolean | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "mentor_profiles_profile_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          code: string | null
          is_anonymous: boolean | null
          last_message: string | null
          last_message_at: string | null
          last_sender_kind: Database["public"]["Enums"]["message_sender"] | null
          message_count: number | null
          priority: Database["public"]["Enums"]["question_priority"] | null
          question_id: string | null
          status: Database["public"]["Enums"]["question_status"] | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      my_questions: {
        Row: {
          category_id: string | null
          code: string | null
          created_at: string | null
          id: string | null
          is_anonymous: boolean | null
          preferred_mentor_id: string | null
          slug: string | null
          status: Database["public"]["Enums"]["question_status"] | null
          status_changed_at: string | null
          subcategory_id: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          code?: string | null
          created_at?: string | null
          id?: string | null
          is_anonymous?: boolean | null
          preferred_mentor_id?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["question_status"] | null
          status_changed_at?: string | null
          subcategory_id?: string | null
          title?: string | null
        }
        Update: {
          category_id?: string | null
          code?: string | null
          created_at?: string | null
          id?: string | null
          is_anonymous?: boolean | null
          preferred_mentor_id?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["question_status"] | null
          status_changed_at?: string | null
          subcategory_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_preferred_mentor_id_fkey"
            columns: ["preferred_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_preferred_mentor_id_fkey"
            columns: ["preferred_mentor_id"]
            isOneToOne: false
            referencedRelation: "mentor_profiles"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "questions_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      question_feed: {
        Row: {
          asked_at: string | null
          asked_by: string | null
          category_name: string | null
          category_slug: string | null
          code: string | null
          excerpt: string | null
          id: string | null
          is_anonymous: boolean | null
          mentor_name: string | null
          search: unknown
          slug: string | null
          status: Database["public"]["Enums"]["question_status"] | null
          status_changed_at: string | null
          subtopic: string | null
          title: string | null
          view_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      review_mentor_application: {
        Args: { application_id: string; approve: boolean; note?: string }
        Returns: undefined
      }
      set_mentor_active: {
        Args: { active: boolean; mentor: string }
        Returns: undefined
      }
      set_user_role: {
        Args: {
          new_role: Database["public"]["Enums"]["user_role"]
          target: string
        }
        Returns: undefined
      }
    }
    Enums: {
      application_status: "pending" | "approved" | "rejected"
      assignment_status:
        | "pending"
        | "accepted"
        | "declined"
        | "cancelled"
        | "completed"
      message_audience: "everyone" | "staff"
      message_sender: "asker" | "mentor" | "admin"
      question_priority: "normal" | "urgent"
      question_status:
        | "submitted"
        | "under_review"
        | "assigned"
        | "accepted"
        | "in_progress"
        | "answer_submitted"
        | "admin_review"
        | "published"
        | "closed"
      report_reason:
        | "spam"
        | "harassment"
        | "hate"
        | "misinformation"
        | "self_harm"
        | "other"
      report_status: "open" | "actioned" | "dismissed"
      report_target: "question" | "video" | "profile" | "discussion"
      status_actor: "asker" | "mentor" | "staff" | "system"
      tone: "violet" | "cyan" | "amber" | "bubblegum" | "ink" | "paper"
      user_role: "super_admin" | "admin" | "moderator" | "mentor" | "member"
      video_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "approved"
        | "rejected"
        | "published"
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
      application_status: ["pending", "approved", "rejected"],
      assignment_status: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
        "completed",
      ],
      message_audience: ["everyone", "staff"],
      message_sender: ["asker", "mentor", "admin"],
      question_priority: ["normal", "urgent"],
      question_status: [
        "submitted",
        "under_review",
        "assigned",
        "accepted",
        "in_progress",
        "answer_submitted",
        "admin_review",
        "published",
        "closed",
      ],
      report_reason: [
        "spam",
        "harassment",
        "hate",
        "misinformation",
        "self_harm",
        "other",
      ],
      report_status: ["open", "actioned", "dismissed"],
      report_target: ["question", "video", "profile", "discussion"],
      status_actor: ["asker", "mentor", "staff", "system"],
      tone: ["violet", "cyan", "amber", "bubblegum", "ink", "paper"],
      user_role: ["super_admin", "admin", "moderator", "mentor", "member"],
      video_status: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
        "published",
      ],
    },
  },
} as const
