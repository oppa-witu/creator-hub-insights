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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          created_at: string
          editor_id: string
          fri: boolean
          id: string
          mon: boolean
          sat: boolean
          sun: boolean
          thu: boolean
          tue: boolean
          updated_at: string
          wed: boolean
          week_start: string
        }
        Insert: {
          created_at?: string
          editor_id: string
          fri?: boolean
          id?: string
          mon?: boolean
          sat?: boolean
          sun?: boolean
          thu?: boolean
          tue?: boolean
          updated_at?: string
          wed?: boolean
          week_start: string
        }
        Update: {
          created_at?: string
          editor_id?: string
          fri?: boolean
          id?: string
          mon?: boolean
          sat?: boolean
          sun?: boolean
          thu?: boolean
          tue?: boolean
          updated_at?: string
          wed?: boolean
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_editor_id_fkey"
            columns: ["editor_id"]
            isOneToOne: false
            referencedRelation: "creators"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      brand_deals: {
        Row: {
          assigned_to: string | null
          brand: string
          created_at: string
          creator_name: string
          date: string
          deadline: string | null
          id: string
          notes: string | null
          stage: string
          value: number
        }
        Insert: {
          assigned_to?: string | null
          brand: string
          created_at?: string
          creator_name: string
          date: string
          deadline?: string | null
          id?: string
          notes?: string | null
          stage: string
          value?: number
        }
        Update: {
          assigned_to?: string | null
          brand?: string
          created_at?: string
          creator_name?: string
          date?: string
          deadline?: string | null
          id?: string
          notes?: string | null
          stage?: string
          value?: number
        }
        Relationships: []
      }
      brand_pipeline: {
        Row: {
          brand_name: string
          brand_type: string
          budget: number
          category: string
          commission_max: number
          commission_min: number
          company_name: string
          contact_name: string
          contact_phone: string
          created_at: string
          created_by: string
          gmv_3m: number
          id: string
          notes: string
          priority: string
          stage: string
          suggest_type: string
          top_products: string[]
          updated_at: string
        }
        Insert: {
          brand_name: string
          brand_type?: string
          budget?: number
          category?: string
          commission_max?: number
          commission_min?: number
          company_name?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          created_by: string
          gmv_3m?: number
          id?: string
          notes?: string
          priority?: string
          stage?: string
          suggest_type?: string
          top_products?: string[]
          updated_at?: string
        }
        Update: {
          brand_name?: string
          brand_type?: string
          budget?: number
          category?: string
          commission_max?: number
          commission_min?: number
          company_name?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          created_by?: string
          gmv_3m?: number
          id?: string
          notes?: string
          priority?: string
          stage?: string
          suggest_type?: string
          top_products?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      brand_pipeline_activities: {
        Row: {
          activity: string
          brand_id: string
          created_at: string
          created_by: string
          id: string
        }
        Insert: {
          activity: string
          brand_id: string
          created_at?: string
          created_by: string
          id?: string
        }
        Update: {
          activity?: string
          brand_id?: string
          created_at?: string
          created_by?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_pipeline_activities_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brand_pipeline"
            referencedColumns: ["id"]
          },
        ]
      }
      content_metrics: {
        Row: {
          created_at: string
          creator_name: string
          engagement_rate: number
          id: string
          month: string
          platform: string
          posts: number
          views: number
        }
        Insert: {
          created_at?: string
          creator_name: string
          engagement_rate?: number
          id?: string
          month: string
          platform: string
          posts?: number
          views?: number
        }
        Update: {
          created_at?: string
          creator_name?: string
          engagement_rate?: number
          id?: string
          month?: string
          platform?: string
          posts?: number
          views?: number
        }
        Relationships: []
      }
      creators: {
        Row: {
          avatar: string
          contract_status: string
          created_at: string
          followers: number
          id: string
          monthly_revenue: number
          name: string
          platform: string
          team: string
          tier: string
        }
        Insert: {
          avatar?: string
          contract_status: string
          created_at?: string
          followers?: number
          id?: string
          monthly_revenue?: number
          name: string
          platform: string
          team?: string
          tier: string
        }
        Update: {
          avatar?: string
          contract_status?: string
          created_at?: string
          followers?: number
          id?: string
          monthly_revenue?: number
          name?: string
          platform?: string
          team?: string
          tier?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      revenue_entries: {
        Row: {
          brand_deal: number
          created_at: string
          creator_id: string
          creator_name: string
          id: string
          month: string
          other: number
          platform_ads: number
          total: number
        }
        Insert: {
          brand_deal?: number
          created_at?: string
          creator_id: string
          creator_name: string
          id?: string
          month: string
          other?: number
          platform_ads?: number
          total?: number
        }
        Update: {
          brand_deal?: number
          created_at?: string
          creator_id?: string
          creator_name?: string
          id?: string
          month?: string
          other?: number
          platform_ads?: number
          total?: number
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          color_tag: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          color_tag?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          color_tag?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_all_profiles: {
        Args: never
        Returns: {
          avatar_url: string
          display_name: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "superadmin" | "user" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["superadmin", "user", "admin"],
    },
  },
} as const
