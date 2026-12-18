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
      articles: {
        Row: {
          author: string
          body: string
          category: string
          excerpt: string
          id: string
          image_url: string
          published: boolean
          published_at: string | null
          reading_minutes: number
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body: string
          category: string
          excerpt: string
          id?: string
          image_url: string
          published?: boolean
          published_at?: string | null
          reading_minutes?: number
          slug: string
          title: string
        }
        Update: {
          author?: string
          body?: string
          category?: string
          excerpt?: string
          id?: string
          image_url?: string
          published?: boolean
          published_at?: string | null
          reading_minutes?: number
          slug?: string
          title?: string
        }
        Relationships: []
      }
      cms_activity: {
        Row: {
          action: string
          created_at: string
          id: string
          target: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          target?: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          target?: string
        }
        Relationships: []
      }
      cms_admin_security: {
        Row: {
          attempts: number
          id: string
          value: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          id: string
          value?: string
          window_start?: string
        }
        Update: {
          attempts?: number
          id?: string
          value?: string
          window_start?: string
        }
        Relationships: []
      }
      cms_admin_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
        }
        Relationships: []
      }
      cms_components: {
        Row: {
          document: NonNullable<Json>
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          document: NonNullable<Json>
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          document?: NonNullable<Json>
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_content_drafts: {
        Row: {
          document: NonNullable<Json>
          key: string
          kind: string
          record_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          document: NonNullable<Json>
          key: string
          kind: string
          record_id: string
          updated_at?: string
        }
        Update: {
          document?: NonNullable<Json>
          key?: string
          kind?: string
          record_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_media: {
        Row: {
          alt: string
          created_at: string
          folder: string
          id: string
          mime_type: string
          name: string
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string
          name: string
          storage_path?: string | null
          url: string
        }
        Update: {
          alt?: string
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string
          name?: string
          storage_path?: string | null
          url?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          archived: boolean
          description: string
          document: NonNullable<Json>
          id: string
          native: boolean
          path: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          description?: string
          document?: NonNullable<Json>
          id?: string
          native?: boolean
          path: string
          title: string
          updated_at?: string
        }
        Update: {
          archived?: boolean
          description?: string
          document?: NonNullable<Json>
          id?: string
          native?: boolean
          path?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_public_pages: {
        Row: {
          description: string
          document: NonNullable<Json>
          native: boolean
          path: string
          published_at: string
          title: string
          visible_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          document: NonNullable<Json>
          native?: boolean
          path: string
          published_at?: string
          title: string
          visible_at?: string
        }
        Update: {
          description?: string
          document?: NonNullable<Json>
          native?: boolean
          path?: string
          published_at?: string
          title?: string
          visible_at?: string
        }
        Relationships: []
      }
      cms_public_settings: {
        Row: {
          id: string
          settings: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          settings?: NonNullable<Json>
        }
        Update: {
          id?: string
          settings?: NonNullable<Json>
        }
        Relationships: []
      }
      cms_scheduled_pages: {
        Row: {
          description: string
          document: NonNullable<Json>
          native: boolean
          path: string
          title: string
          visible_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          document: NonNullable<Json>
          native?: boolean
          path: string
          title: string
          visible_at: string
        }
        Update: {
          description?: string
          document?: NonNullable<Json>
          native?: boolean
          path?: string
          title?: string
          visible_at?: string
        }
        Relationships: []
      }
      cms_settings: {
        Row: {
          draft: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          draft?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          draft?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_versions: {
        Row: {
          action: string
          created_at: string
          description: string
          document: NonNullable<Json>
          id: string
          page_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          description?: string
          document: NonNullable<Json>
          id?: string
          page_id: string
          title: string
        }
        Update: {
          action?: string
          created_at?: string
          description?: string
          document?: NonNullable<Json>
          id?: string
          page_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "cms_versions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "cms_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_inquiries: {
        Row: {
          created_at: string
          details: string
          email: string
          event_date: string
          event_location: string
          event_type: string
          full_name: string
          id: string
          organisation: string
          service_required: string
          telephone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          email: string
          event_date: string
          event_location: string
          event_type: string
          full_name: string
          id?: string
          organisation?: string
          service_required: string
          telephone: string
        }
        Update: {
          created_at?: string
          details?: string
          email?: string
          event_date?: string
          event_location?: string
          event_type?: string
          full_name?: string
          id?: string
          organisation?: string
          service_required?: string
          telephone?: string
        }
        Relationships: []
      }
      home_slides: {
        Row: {
          created_at: string
          description: string
          display_order: number
          eyebrow: string
          highlight: string
          id: string
          image_url: string
          is_published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          display_order?: number
          eyebrow: string
          highlight: string
          id?: string
          image_url: string
          is_published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          eyebrow?: string
          highlight?: string
          id?: string
          image_url?: string
          is_published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_requests: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      portfolio_projects: {
        Row: {
          category: string
          description: string
          id: string
          image_url: string
          published: boolean
          sort_order: number
          title: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          description: string
          id?: string
          image_url: string
          published?: boolean
          sort_order?: number
          title: string
          video_url?: string | null
        }
        Update: {
          category?: string
          description?: string
          id?: string
          image_url?: string
          published?: boolean
          sort_order?: number
          title?: string
          video_url?: string | null
        }
        Relationships: []
      }
      professional_inquiries: {
        Row: {
          created_at: string
          details: string
          email: string
          full_name: string
          id: string
          organisation: string
          service_required: string
          subject: string
          telephone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          email: string
          full_name: string
          id?: string
          organisation?: string
          service_required: string
          subject: string
          telephone: string
        }
        Update: {
          created_at?: string
          details?: string
          email?: string
          full_name?: string
          id?: string
          organisation?: string
          service_required?: string
          subject?: string
          telephone?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          approach: NonNullable<Json>
          category: string
          created_at: string
          display_order: number
          faqs: NonNullable<Json>
          full_description: string
          gallery_images: string[]
          hero_image: string
          id: string
          is_featured: boolean
          is_published: boolean
          offerings: NonNullable<Json>
          related_services: string[]
          seo_description: string
          seo_title: string
          short_description: string
          slug: string
          target_clients: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approach?: NonNullable<Json>
          category: string
          created_at?: string
          display_order?: number
          faqs?: NonNullable<Json>
          full_description?: string
          gallery_images?: string[]
          hero_image?: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          offerings?: NonNullable<Json>
          related_services?: string[]
          seo_description?: string
          seo_title?: string
          short_description?: string
          slug: string
          target_clients?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          approach?: NonNullable<Json>
          category?: string
          created_at?: string
          display_order?: number
          faqs?: NonNullable<Json>
          full_description?: string
          gallery_images?: string[]
          hero_image?: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          offerings?: NonNullable<Json>
          related_services?: string[]
          seo_description?: string
          seo_title?: string
          short_description?: string
          slug?: string
          target_clients?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string
          created_at: string
          display_order: number
          id: string
          is_published: boolean
          name: string
          photo: string
          role: string
          specialty: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          name: string
          photo?: string
          role?: string
          specialty: string
          updated_at?: string
        }
        Update: {
          bio?: string
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          name?: string
          photo?: string
          role?: string
          specialty?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cms_take_login_attempt: {
        Args: { _id: string; _limit: number }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
