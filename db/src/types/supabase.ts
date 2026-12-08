export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      api_tokens: {
        Row: {
          created_at: string
          id: string
          last_regenerated_at: string | null
          last_used_at: string | null
          name: string
          token: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_regenerated_at?: string | null
          last_used_at?: string | null
          name: string
          token?: string
          workspace_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_regenerated_at?: string | null
          last_used_at?: string | null
          name?: string
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_tokens_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      apollo_contacts: {
        Row: {
          account: Json | null
          account_id: string | null
          city: string | null
          country: string | null
          created_at: string
          departments: string[] | null
          email: string | null
          email_domain_catchall: boolean | null
          email_status:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          employment_history: Json | null
          extrapolated_email_confidence: number | null
          facebook_url: string | null
          first_name: string | null
          functions: string[] | null
          github_url: string | null
          headline: string | null
          id: string
          intent_strength: number | null
          is_likely_to_engage: boolean | null
          last_name: string | null
          linkedin_url: string | null
          name: string | null
          organization: Json | null
          organization_id: string | null
          phone_numbers: Json | null
          photo_url: string | null
          revealed_for_current_team: boolean | null
          seniority: string | null
          show_intent: boolean | null
          state: string | null
          subdepartments: string[] | null
          timezone: string | null
          title: string | null
          twitter_url: string | null
          updated_at: string
        }
        Insert: {
          account?: Json | null
          account_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          email?: string | null
          email_domain_catchall?: boolean | null
          email_status?:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          employment_history?: Json | null
          extrapolated_email_confidence?: number | null
          facebook_url?: string | null
          first_name?: string | null
          functions?: string[] | null
          github_url?: string | null
          headline?: string | null
          id: string
          intent_strength?: number | null
          is_likely_to_engage?: boolean | null
          last_name?: string | null
          linkedin_url?: string | null
          name?: string | null
          organization?: Json | null
          organization_id?: string | null
          phone_numbers?: Json | null
          photo_url?: string | null
          revealed_for_current_team?: boolean | null
          seniority?: string | null
          show_intent?: boolean | null
          state?: string | null
          subdepartments?: string[] | null
          timezone?: string | null
          title?: string | null
          twitter_url?: string | null
          updated_at?: string
        }
        Update: {
          account?: Json | null
          account_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          email?: string | null
          email_domain_catchall?: boolean | null
          email_status?:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          employment_history?: Json | null
          extrapolated_email_confidence?: number | null
          facebook_url?: string | null
          first_name?: string | null
          functions?: string[] | null
          github_url?: string | null
          headline?: string | null
          id?: string
          intent_strength?: number | null
          is_likely_to_engage?: boolean | null
          last_name?: string | null
          linkedin_url?: string | null
          name?: string | null
          organization?: Json | null
          organization_id?: string | null
          phone_numbers?: Json | null
          photo_url?: string | null
          revealed_for_current_team?: boolean | null
          seniority?: string | null
          show_intent?: boolean | null
          state?: string | null
          subdepartments?: string[] | null
          timezone?: string | null
          title?: string | null
          twitter_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bulk_mailbox_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          current_mailbox: string | null
          error_csv_url: string | null
          failed_mailboxes: number
          failed_mailboxes_data: Json | null
          id: string
          processed_mailboxes: number
          status: string
          successful_mailboxes: number
          total_mailboxes: number
          updated_at: string
          workspace_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_mailbox?: string | null
          error_csv_url?: string | null
          failed_mailboxes?: number
          failed_mailboxes_data?: Json | null
          id: string
          processed_mailboxes?: number
          status?: string
          successful_mailboxes?: number
          total_mailboxes: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_mailbox?: string | null
          error_csv_url?: string | null
          failed_mailboxes?: number
          failed_mailboxes_data?: Json | null
          id?: string
          processed_mailboxes?: number
          status?: string
          successful_mailboxes?: number
          total_mailboxes?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_mailbox_jobs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      bypass_email_verification: {
        Row: {
          created_at: string | null
          created_by: string | null
          email: string
          id: string
          reason: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          email: string
          id?: string
          reason?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          email?: string
          id?: string
          reason?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      campaign_alert_notifications: {
        Row: {
          alert_type: string
          campaign_id: string
          created_at: string
          id: string
          sent_at: string
        }
        Insert: {
          alert_type: string
          campaign_id: string
          created_at?: string
          id?: string
          sent_at?: string
        }
        Update: {
          alert_type?: string
          campaign_id?: string
          created_at?: string
          id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_alert_notifications_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_companies: {
        Row: {
          buyer_personas: Json | null
          campaign_id: string
          company_name: string
          company_overview: string | null
          company_sizes: Database["public"]["Enums"]["company_sizes"][] | null
          company_url: string | null
          created_at: string
          fit_scoring_filters: Json | null
          id: string
          include_similar_titles: boolean | null
          industries: string[] | null
          job_seniorities: string[] | null
          job_titles: string[] | null
          keywords: string[] | null
          locations: string[] | null
          organization_locations: string[] | null
          product_description: string | null
          products: Json | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          buyer_personas?: Json | null
          campaign_id: string
          company_name: string
          company_overview?: string | null
          company_sizes?: Database["public"]["Enums"]["company_sizes"][] | null
          company_url?: string | null
          created_at?: string
          fit_scoring_filters?: Json | null
          id?: string
          include_similar_titles?: boolean | null
          industries?: string[] | null
          job_seniorities?: string[] | null
          job_titles?: string[] | null
          keywords?: string[] | null
          locations?: string[] | null
          organization_locations?: string[] | null
          product_description?: string | null
          products?: Json | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          buyer_personas?: Json | null
          campaign_id?: string
          company_name?: string
          company_overview?: string | null
          company_sizes?: Database["public"]["Enums"]["company_sizes"][] | null
          company_url?: string | null
          created_at?: string
          fit_scoring_filters?: Json | null
          id?: string
          include_similar_titles?: boolean | null
          industries?: string[] | null
          job_seniorities?: string[] | null
          job_titles?: string[] | null
          keywords?: string[] | null
          locations?: string[] | null
          organization_locations?: string[] | null
          product_description?: string | null
          products?: Json | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_companies_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_contacts: {
        Row: {
          buyer_persona: Json | null
          campaign_id: string
          company_fit_score: number | null
          contact_id: string
          created_at: string
          error: string | null
          next_action_at: string | null
          next_action_status:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          unsubscribed_at: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          buyer_persona?: Json | null
          campaign_id: string
          company_fit_score?: number | null
          contact_id: string
          created_at?: string
          error?: string | null
          next_action_at?: string | null
          next_action_status?:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          unsubscribed_at?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          buyer_persona?: Json | null
          campaign_id?: string
          company_fit_score?: number | null
          contact_id?: string
          created_at?: string
          error?: string | null
          next_action_at?: string | null
          next_action_status?:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          unsubscribed_at?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_contacts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_organizations: {
        Row: {
          campaign_id: string
          created_at: string | null
          description: string | null
          id: string
          linkedin_url: string | null
          match_percentage: number | null
          matching_criteria: Json | null
          name: string
          primary_industry: string | null
          website_url: string | null
        }
        Insert: {
          campaign_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          linkedin_url?: string | null
          match_percentage?: number | null
          matching_criteria?: Json | null
          name: string
          primary_industry?: string | null
          website_url?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          linkedin_url?: string | null
          match_percentage?: number | null
          matching_criteria?: Json | null
          name?: string
          primary_industry?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_organizations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_response_handling: {
        Row: {
          campaign_id: string
          cc_owner: boolean | null
          created_at: string
          cta_url: string | null
          custom_message: string | null
          id: string
          is_active: boolean | null
          priority: number | null
          question_pattern: string | null
          research_website: string | null
          response_mode: Database["public"]["Enums"]["response_mode_enum"]
          response_type: Database["public"]["Enums"]["response_type_enum"]
          stop_campaign: boolean | null
          unsubscribe: boolean | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          campaign_id: string
          cc_owner?: boolean | null
          created_at?: string
          cta_url?: string | null
          custom_message?: string | null
          id?: string
          is_active?: boolean | null
          priority?: number | null
          question_pattern?: string | null
          research_website?: string | null
          response_mode?: Database["public"]["Enums"]["response_mode_enum"]
          response_type: Database["public"]["Enums"]["response_type_enum"]
          stop_campaign?: boolean | null
          unsubscribe?: boolean | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          campaign_id?: string
          cc_owner?: boolean | null
          created_at?: string
          cta_url?: string | null
          custom_message?: string | null
          id?: string
          is_active?: boolean | null
          priority?: number | null
          question_pattern?: string | null
          research_website?: string | null
          response_mode?: Database["public"]["Enums"]["response_mode_enum"]
          response_type?: Database["public"]["Enums"]["response_type_enum"]
          stop_campaign?: boolean | null
          unsubscribe?: boolean | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_response_handling_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_response_handling_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_seller_personas: {
        Row: {
          campaign_id: string
          created_at: string
          seller_persona_id: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          seller_persona_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          seller_persona_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_seller_personas_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_seller_personas_seller_persona_id_fkey"
            columns: ["seller_persona_id"]
            isOneToOne: false
            referencedRelation: "seller_personas"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_videos: {
        Row: {
          banner_text: string | null
          calendly_url: string | null
          campaign_id: string | null
          contact_id: string | null
          created_at: string
          gif_url: string | null
          id: string
          meeting_url: string | null
          message_html: string | null
          message_text: string | null
          title: string | null
          updated_at: string
          video_status: Database["public"]["Enums"]["video_job_status"] | null
          video_url: string | null
          workspace_id: string
        }
        Insert: {
          banner_text?: string | null
          calendly_url?: string | null
          campaign_id?: string | null
          contact_id?: string | null
          created_at?: string
          gif_url?: string | null
          id?: string
          meeting_url?: string | null
          message_html?: string | null
          message_text?: string | null
          title?: string | null
          updated_at?: string
          video_status?: Database["public"]["Enums"]["video_job_status"] | null
          video_url?: string | null
          workspace_id: string
        }
        Update: {
          banner_text?: string | null
          calendly_url?: string | null
          campaign_id?: string | null
          contact_id?: string | null
          created_at?: string
          gif_url?: string | null
          id?: string
          meeting_url?: string | null
          message_html?: string | null
          message_text?: string | null
          title?: string | null
          updated_at?: string
          video_status?: Database["public"]["Enums"]["video_job_status"] | null
          video_url?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_videos_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_videos_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_videos_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_workflows: {
        Row: {
          created_at: string | null
          description: string | null
          entry_campaign_id: string | null
          entry_conditions: Json | null
          execution_flow: Json | null
          exit_conditions: Json | null
          id: string
          is_active: boolean | null
          is_template: boolean | null
          name: string
          settings: Json | null
          trigger_campaign_ids: string[] | null
          updated_at: string | null
          visitor_list_id: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          entry_campaign_id?: string | null
          entry_conditions?: Json | null
          execution_flow?: Json | null
          exit_conditions?: Json | null
          id?: string
          is_active?: boolean | null
          is_template?: boolean | null
          name: string
          settings?: Json | null
          trigger_campaign_ids?: string[] | null
          updated_at?: string | null
          visitor_list_id?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          entry_campaign_id?: string | null
          entry_conditions?: Json | null
          execution_flow?: Json | null
          exit_conditions?: Json | null
          id?: string
          is_active?: boolean | null
          is_template?: boolean | null
          name?: string
          settings?: Json | null
          trigger_campaign_ids?: string[] | null
          updated_at?: string | null
          visitor_list_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_workflows_entry_campaign_id_fkey"
            columns: ["entry_campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_workflows_visitor_list_id_fkey"
            columns: ["visitor_list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_workflows_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          account_fit_analysis: Json | null
          account_quantity: number | null
          add_video_to_emails: boolean[] | null
          auto_purchase_bundle_credit: boolean
          auto_purchased_credits: number
          campaign_owners: string[]
          created_at: string
          credit_limit: number | null
          custom_signature: string | null
          day_count_between_emails: number
          deep_research_enabled: boolean
          email_count_per_lead: number
          enable_email_ramp_up: boolean
          enabled_prompt_ids: Json | null
          ended_at: string | null
          exclude_leads_from_campaign_ids: string[] | null
          freeform_context_description: string | null
          freeform_sample_body: string | null
          freeform_sample_subject: string | null
          freeform_target_audience: string | null
          id: string
          intent_config: Json | null
          intro_video_url: string | null
          is_freeform_campaign: boolean | null
          lead_count: number
          lead_info: Json
          metadata: Json
          name: string
          offer: Json[]
          pause_reason: string | null
          performance_tracking_enabled: boolean
          pitch_video_url: string | null
          recipient_timezone: Database["public"]["Enums"]["campaign_recipient_timezone_setting"]
          safety_paused_until: string | null
          sending_schedule: Database["public"]["Enums"]["weekday"][]
          started_at: string | null
          status: Database["public"]["Enums"]["campaign_status"]
          type: Database["public"]["Enums"]["campaign_type"]
          unsubscribe_type: Database["public"]["Enums"]["unsubscribe_type"]
          updated_at: string
          url_submitted: string | null
          video_landing_page_id: string | null
          workspace_id: string
        }
        Insert: {
          account_fit_analysis?: Json | null
          account_quantity?: number | null
          add_video_to_emails?: boolean[] | null
          auto_purchase_bundle_credit?: boolean
          auto_purchased_credits?: number
          campaign_owners?: string[]
          created_at?: string
          credit_limit?: number | null
          custom_signature?: string | null
          day_count_between_emails?: number
          deep_research_enabled?: boolean
          email_count_per_lead?: number
          enable_email_ramp_up?: boolean
          enabled_prompt_ids?: Json | null
          ended_at?: string | null
          exclude_leads_from_campaign_ids?: string[] | null
          freeform_context_description?: string | null
          freeform_sample_body?: string | null
          freeform_sample_subject?: string | null
          freeform_target_audience?: string | null
          id?: string
          intent_config?: Json | null
          intro_video_url?: string | null
          is_freeform_campaign?: boolean | null
          lead_count?: number
          lead_info: Json
          metadata?: Json
          name: string
          offer: Json[]
          pause_reason?: string | null
          performance_tracking_enabled?: boolean
          pitch_video_url?: string | null
          recipient_timezone?: Database["public"]["Enums"]["campaign_recipient_timezone_setting"]
          safety_paused_until?: string | null
          sending_schedule?: Database["public"]["Enums"]["weekday"][]
          started_at?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          type: Database["public"]["Enums"]["campaign_type"]
          unsubscribe_type?: Database["public"]["Enums"]["unsubscribe_type"]
          updated_at?: string
          url_submitted?: string | null
          video_landing_page_id?: string | null
          workspace_id: string
        }
        Update: {
          account_fit_analysis?: Json | null
          account_quantity?: number | null
          add_video_to_emails?: boolean[] | null
          auto_purchase_bundle_credit?: boolean
          auto_purchased_credits?: number
          campaign_owners?: string[]
          created_at?: string
          credit_limit?: number | null
          custom_signature?: string | null
          day_count_between_emails?: number
          deep_research_enabled?: boolean
          email_count_per_lead?: number
          enable_email_ramp_up?: boolean
          enabled_prompt_ids?: Json | null
          ended_at?: string | null
          exclude_leads_from_campaign_ids?: string[] | null
          freeform_context_description?: string | null
          freeform_sample_body?: string | null
          freeform_sample_subject?: string | null
          freeform_target_audience?: string | null
          id?: string
          intent_config?: Json | null
          intro_video_url?: string | null
          is_freeform_campaign?: boolean | null
          lead_count?: number
          lead_info?: Json
          metadata?: Json
          name?: string
          offer?: Json[]
          pause_reason?: string | null
          performance_tracking_enabled?: boolean
          pitch_video_url?: string | null
          recipient_timezone?: Database["public"]["Enums"]["campaign_recipient_timezone_setting"]
          safety_paused_until?: string | null
          sending_schedule?: Database["public"]["Enums"]["weekday"][]
          started_at?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          type?: Database["public"]["Enums"]["campaign_type"]
          unsubscribe_type?: Database["public"]["Enums"]["unsubscribe_type"]
          updated_at?: string
          url_submitted?: string | null
          video_landing_page_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_video_landing_page_id_fkey"
            columns: ["video_landing_page_id"]
            isOneToOne: false
            referencedRelation: "video_landing_page_settings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      company_details: {
        Row: {
          buyers: string[] | null
          company_address: string
          company_description: string | null
          company_name: string
          company_overview: string | null
          company_website: string
          competitive_advantage: string | null
          competitors: string[] | null
          created_at: string
          id: string
          industries: string[] | null
          linkedin_url: string | null
          offerings: string | null
          twitter_url: string | null
          use_in_campaigns: boolean | null
          users: string[] | null
          workspace_id: string
        }
        Insert: {
          buyers?: string[] | null
          company_address: string
          company_description?: string | null
          company_name: string
          company_overview?: string | null
          company_website: string
          competitive_advantage?: string | null
          competitors?: string[] | null
          created_at?: string
          id?: string
          industries?: string[] | null
          linkedin_url?: string | null
          offerings?: string | null
          twitter_url?: string | null
          use_in_campaigns?: boolean | null
          users?: string[] | null
          workspace_id: string
        }
        Update: {
          buyers?: string[] | null
          company_address?: string
          company_description?: string | null
          company_name?: string
          company_overview?: string | null
          company_website?: string
          competitive_advantage?: string | null
          competitors?: string[] | null
          created_at?: string
          id?: string
          industries?: string[] | null
          linkedin_url?: string | null
          offerings?: string | null
          twitter_url?: string | null
          use_in_campaigns?: boolean | null
          users?: string[] | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_details_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          account: Json | null
          apollo_account_id: string | null
          apollo_id: string | null
          apollo_organization_id: string | null
          city: string | null
          company_id: string | null
          company_name: string | null
          country: string | null
          created_at: string
          departments: string[] | null
          do_not_send_reason:
            | Database["public"]["Enums"]["contact_do_not_send_reason"]
            | null
          email: string | null
          email_status:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          email_validated_at: string | null
          email_validation_status: Json | null
          employment_history: Json | null
          enriched_at: string | null
          extrapolated_email_confidence: number | null
          facebook_url: string | null
          first_name: string | null
          functions: string[] | null
          github_url: string | null
          headline: string | null
          id: string
          intent_email_status:
            | Database["public"]["Enums"]["intent_email_status"]
            | null
          intent_reason: string | null
          intent_status:
            | Database["public"]["Enums"]["intent_lead_status"]
            | null
          last_name: string | null
          linkedin_url: string | null
          name: string | null
          organization: Json | null
          phone_number: string | null
          photo_url: string | null
          seniority: string | null
          source: string | null
          source_id: string | null
          source_post_id: string | null
          source_post_url: string | null
          state: string | null
          subdepartments: string[] | null
          timezone: string | null
          title: string | null
          twitter_url: string | null
          unsubscribed_at: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          account?: Json | null
          apollo_account_id?: string | null
          apollo_id?: string | null
          apollo_organization_id?: string | null
          city?: string | null
          company_id?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          do_not_send_reason?:
            | Database["public"]["Enums"]["contact_do_not_send_reason"]
            | null
          email?: string | null
          email_status?:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          email_validated_at?: string | null
          email_validation_status?: Json | null
          employment_history?: Json | null
          enriched_at?: string | null
          extrapolated_email_confidence?: number | null
          facebook_url?: string | null
          first_name?: string | null
          functions?: string[] | null
          github_url?: string | null
          headline?: string | null
          id?: string
          intent_email_status?:
            | Database["public"]["Enums"]["intent_email_status"]
            | null
          intent_reason?: string | null
          intent_status?:
            | Database["public"]["Enums"]["intent_lead_status"]
            | null
          last_name?: string | null
          linkedin_url?: string | null
          name?: string | null
          organization?: Json | null
          phone_number?: string | null
          photo_url?: string | null
          seniority?: string | null
          source?: string | null
          source_id?: string | null
          source_post_id?: string | null
          source_post_url?: string | null
          state?: string | null
          subdepartments?: string[] | null
          timezone?: string | null
          title?: string | null
          twitter_url?: string | null
          unsubscribed_at?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          account?: Json | null
          apollo_account_id?: string | null
          apollo_id?: string | null
          apollo_organization_id?: string | null
          city?: string | null
          company_id?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          do_not_send_reason?:
            | Database["public"]["Enums"]["contact_do_not_send_reason"]
            | null
          email?: string | null
          email_status?:
            | Database["public"]["Enums"]["contact_email_status"]
            | null
          email_validated_at?: string | null
          email_validation_status?: Json | null
          employment_history?: Json | null
          enriched_at?: string | null
          extrapolated_email_confidence?: number | null
          facebook_url?: string | null
          first_name?: string | null
          functions?: string[] | null
          github_url?: string | null
          headline?: string | null
          id?: string
          intent_email_status?:
            | Database["public"]["Enums"]["intent_email_status"]
            | null
          intent_reason?: string | null
          intent_status?:
            | Database["public"]["Enums"]["intent_lead_status"]
            | null
          last_name?: string | null
          linkedin_url?: string | null
          name?: string | null
          organization?: Json | null
          phone_number?: string | null
          photo_url?: string | null
          seniority?: string | null
          source?: string | null
          source_id?: string | null
          source_post_id?: string | null
          source_post_url?: string | null
          state?: string | null
          subdepartments?: string[] | null
          timezone?: string | null
          title?: string | null
          twitter_url?: string | null
          unsubscribed_at?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "campaign_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_usage_transactions: {
        Row: {
          amount: number
          created_at: string
          credit_type: Database["public"]["Enums"]["credit_type"]
          description: string | null
          id: string
          subscription_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          credit_type: Database["public"]["Enums"]["credit_type"]
          description?: string | null
          id?: string
          subscription_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          credit_type?: Database["public"]["Enums"]["credit_type"]
          description?: string | null
          id?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_usage_transactions_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_account_owners: {
        Row: {
          created_at: string | null
          crm_account_id: string
          crm_user_id: string
          id: string
          is_primary: boolean | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          crm_account_id: string
          crm_user_id: string
          id?: string
          is_primary?: boolean | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          crm_account_id?: string
          crm_user_id?: string
          id?: string
          is_primary?: boolean | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_account_owners_crm_account_id_fkey"
            columns: ["crm_account_id"]
            isOneToOne: false
            referencedRelation: "crm_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_account_owners_crm_user_id_fkey"
            columns: ["crm_user_id"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_account_owners_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_accounts: {
        Row: {
          account_status: string | null
          account_type: string | null
          address_line1: string | null
          address_line2: string | null
          annual_revenue: number | null
          city: string | null
          company_size: string | null
          country: string | null
          created_at: string | null
          custom_fields: Json | null
          description: string | null
          domain: string
          id: string
          industry: string | null
          last_contact_date: string | null
          lead_source: string | null
          name: string
          next_followup_date: string | null
          owner: string | null
          phone_number: string | null
          postal_code: string | null
          source_tables: string[] | null
          state: string | null
          tags: string[] | null
          updated_at: string | null
          website_url: string | null
          workspace_id: string
        }
        Insert: {
          account_status?: string | null
          account_type?: string | null
          address_line1?: string | null
          address_line2?: string | null
          annual_revenue?: number | null
          city?: string | null
          company_size?: string | null
          country?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          description?: string | null
          domain: string
          id?: string
          industry?: string | null
          last_contact_date?: string | null
          lead_source?: string | null
          name: string
          next_followup_date?: string | null
          owner?: string | null
          phone_number?: string | null
          postal_code?: string | null
          source_tables?: string[] | null
          state?: string | null
          tags?: string[] | null
          updated_at?: string | null
          website_url?: string | null
          workspace_id: string
        }
        Update: {
          account_status?: string | null
          account_type?: string | null
          address_line1?: string | null
          address_line2?: string | null
          annual_revenue?: number | null
          city?: string | null
          company_size?: string | null
          country?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          description?: string | null
          domain?: string
          id?: string
          industry?: string | null
          last_contact_date?: string | null
          lead_source?: string | null
          name?: string
          next_followup_date?: string | null
          owner?: string | null
          phone_number?: string | null
          postal_code?: string | null
          source_tables?: string[] | null
          state?: string | null
          tags?: string[] | null
          updated_at?: string | null
          website_url?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_accounts_owner_fkey"
            columns: ["owner"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_accounts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_activities: {
        Row: {
          activity_date: string | null
          activity_type: string
          completed: boolean | null
          created_at: string | null
          crm_account_id: string | null
          crm_lead_id: string | null
          crm_opportunity_id: string | null
          description: string | null
          due_date: string | null
          id: string
          owner: string | null
          subject: string
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          activity_date?: string | null
          activity_type: string
          completed?: boolean | null
          created_at?: string | null
          crm_account_id?: string | null
          crm_lead_id?: string | null
          crm_opportunity_id?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          owner?: string | null
          subject: string
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          activity_date?: string | null
          activity_type?: string
          completed?: boolean | null
          created_at?: string | null
          crm_account_id?: string | null
          crm_lead_id?: string | null
          crm_opportunity_id?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          owner?: string | null
          subject?: string
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_crm_account_id_fkey"
            columns: ["crm_account_id"]
            isOneToOne: false
            referencedRelation: "crm_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_crm_lead_id_fkey"
            columns: ["crm_lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_crm_opportunity_id_fkey"
            columns: ["crm_opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_owner_fkey"
            columns: ["owner"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_lead_owners: {
        Row: {
          created_at: string | null
          crm_lead_id: string
          crm_user_id: string
          id: string
          is_primary: boolean | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          crm_lead_id: string
          crm_user_id: string
          id?: string
          is_primary?: boolean | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          crm_lead_id?: string
          crm_user_id?: string
          id?: string
          is_primary?: boolean | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_lead_owners_crm_lead_id_fkey"
            columns: ["crm_lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_lead_owners_crm_user_id_fkey"
            columns: ["crm_user_id"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_lead_owners_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_leads: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          city: string | null
          country: string | null
          created_at: string | null
          crm_account_id: string | null
          custom_fields: Json | null
          department: string | null
          do_not_contact: boolean | null
          email: string | null
          email_bounced: boolean | null
          email_unsubscribed: boolean | null
          first_name: string | null
          full_name: string | null
          id: string
          job_title: string | null
          last_contact_date: string | null
          last_name: string | null
          lead_score: number | null
          lead_source: string | null
          lead_status: string | null
          linkedin_url: string | null
          mobile_number: string | null
          next_followup_date: string | null
          owner: string | null
          phone_number: string | null
          postal_code: string | null
          qualification_notes: string | null
          source_tables: string[] | null
          state: string | null
          tags: string[] | null
          timezone: string | null
          twitter_handle: string | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          crm_account_id?: string | null
          custom_fields?: Json | null
          department?: string | null
          do_not_contact?: boolean | null
          email?: string | null
          email_bounced?: boolean | null
          email_unsubscribed?: boolean | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          last_contact_date?: string | null
          last_name?: string | null
          lead_score?: number | null
          lead_source?: string | null
          lead_status?: string | null
          linkedin_url?: string | null
          mobile_number?: string | null
          next_followup_date?: string | null
          owner?: string | null
          phone_number?: string | null
          postal_code?: string | null
          qualification_notes?: string | null
          source_tables?: string[] | null
          state?: string | null
          tags?: string[] | null
          timezone?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          crm_account_id?: string | null
          custom_fields?: Json | null
          department?: string | null
          do_not_contact?: boolean | null
          email?: string | null
          email_bounced?: boolean | null
          email_unsubscribed?: boolean | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          last_contact_date?: string | null
          last_name?: string | null
          lead_score?: number | null
          lead_source?: string | null
          lead_status?: string | null
          linkedin_url?: string | null
          mobile_number?: string | null
          next_followup_date?: string | null
          owner?: string | null
          phone_number?: string | null
          postal_code?: string | null
          qualification_notes?: string | null
          source_tables?: string[] | null
          state?: string | null
          tags?: string[] | null
          timezone?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_leads_crm_account_id_fkey"
            columns: ["crm_account_id"]
            isOneToOne: false
            referencedRelation: "crm_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_leads_owner_fkey"
            columns: ["owner"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_leads_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_notes: {
        Row: {
          content: string
          created_at: string
          crm_user_id: string | null
          id: string
          lead_id: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          content: string
          created_at?: string
          crm_user_id?: string | null
          id?: string
          lead_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          content?: string
          created_at?: string
          crm_user_id?: string | null
          id?: string
          lead_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_notes_crm_user_id_fkey"
            columns: ["crm_user_id"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_notes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_notes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_opportunities: {
        Row: {
          actual_close_date: string | null
          amount: number | null
          competitor_info: string | null
          created_at: string | null
          crm_account_id: string | null
          currency: string | null
          custom_fields: Json | null
          description: string | null
          expected_close_date: string | null
          id: string
          lead_source: string | null
          loss_reason: string | null
          name: string
          next_step: string | null
          opportunity_type: string | null
          owner: string | null
          probability: number | null
          stage: string
          tags: string[] | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          actual_close_date?: string | null
          amount?: number | null
          competitor_info?: string | null
          created_at?: string | null
          crm_account_id?: string | null
          currency?: string | null
          custom_fields?: Json | null
          description?: string | null
          expected_close_date?: string | null
          id?: string
          lead_source?: string | null
          loss_reason?: string | null
          name: string
          next_step?: string | null
          opportunity_type?: string | null
          owner?: string | null
          probability?: number | null
          stage?: string
          tags?: string[] | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          actual_close_date?: string | null
          amount?: number | null
          competitor_info?: string | null
          created_at?: string | null
          crm_account_id?: string | null
          currency?: string | null
          custom_fields?: Json | null
          description?: string | null
          expected_close_date?: string | null
          id?: string
          lead_source?: string | null
          loss_reason?: string | null
          name?: string
          next_step?: string | null
          opportunity_type?: string | null
          owner?: string | null
          probability?: number | null
          stage?: string
          tags?: string[] | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_opportunities_crm_account_id_fkey"
            columns: ["crm_account_id"]
            isOneToOne: false
            referencedRelation: "crm_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_opportunities_owner_fkey"
            columns: ["owner"]
            isOneToOne: false
            referencedRelation: "crm_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_opportunities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_opportunity_leads: {
        Row: {
          created_at: string | null
          id: string
          is_primary_contact: boolean | null
          lead_id: string
          opportunity_id: string
          role: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_primary_contact?: boolean | null
          lead_id: string
          opportunity_id: string
          role?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_primary_contact?: boolean | null
          lead_id?: string
          opportunity_id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_opportunity_leads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_opportunity_leads_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_opportunity_stages: {
        Row: {
          created_at: string | null
          id: string
          is_closed_lost: boolean | null
          is_closed_won: boolean | null
          name: string
          position: number
          probability: number | null
          stage_color: string | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_closed_lost?: boolean | null
          is_closed_won?: boolean | null
          name: string
          position: number
          probability?: number | null
          stage_color?: string | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_closed_lost?: boolean | null
          is_closed_won?: boolean | null
          name?: string
          position?: number
          probability?: number | null
          stage_color?: string | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_opportunity_stages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_users: {
        Row: {
          bio: string | null
          created_at: string | null
          department: string | null
          display_name: string | null
          id: string
          is_active: boolean | null
          job_title: string | null
          mobile_number: string | null
          phone_number: string | null
          updated_at: string | null
          user_id: string
          workspace_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          department?: string | null
          display_name?: string | null
          id?: string
          is_active?: boolean | null
          job_title?: string | null
          mobile_number?: string | null
          phone_number?: string | null
          updated_at?: string | null
          user_id: string
          workspace_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          department?: string | null
          display_name?: string | null
          id?: string
          is_active?: boolean | null
          job_title?: string | null
          mobile_number?: string | null
          phone_number?: string | null
          updated_at?: string | null
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_users_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_domains: {
        Row: {
          created_at: string | null
          domain: string
          id: string
          renewal_date: string | null
          status: Database["public"]["Enums"]["custom_domain_status"] | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          domain: string
          id?: string
          renewal_date?: string | null
          status?: Database["public"]["Enums"]["custom_domain_status"] | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          domain?: string
          id?: string
          renewal_date?: string | null
          status?: Database["public"]["Enums"]["custom_domain_status"] | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_domains_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_field_definitions: {
        Row: {
          created_at: string | null
          created_by: string | null
          field_config: Json | null
          field_label: string
          field_name: string
          field_order: number
          field_type: Database["public"]["Enums"]["custom_field_type"]
          id: string
          is_required: boolean | null
          is_visible: boolean | null
          table_name: string
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          field_config?: Json | null
          field_label: string
          field_name: string
          field_order?: number
          field_type: Database["public"]["Enums"]["custom_field_type"]
          id?: string
          is_required?: boolean | null
          is_visible?: boolean | null
          table_name: string
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          field_config?: Json | null
          field_label?: string
          field_name?: string
          field_order?: number
          field_type?: Database["public"]["Enums"]["custom_field_type"]
          id?: string
          is_required?: boolean | null
          is_visible?: boolean | null
          table_name?: string
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_field_definitions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_field_values: {
        Row: {
          boolean_value: boolean | null
          created_at: string | null
          date_value: string | null
          field_definition_id: string
          id: string
          json_value: Json | null
          number_value: number | null
          record_id: string
          text_value: string | null
          updated_at: string | null
        }
        Insert: {
          boolean_value?: boolean | null
          created_at?: string | null
          date_value?: string | null
          field_definition_id: string
          id?: string
          json_value?: Json | null
          number_value?: number | null
          record_id: string
          text_value?: string | null
          updated_at?: string | null
        }
        Update: {
          boolean_value?: boolean | null
          created_at?: string | null
          date_value?: string | null
          field_definition_id?: string
          id?: string
          json_value?: Json | null
          number_value?: number | null
          record_id?: string
          text_value?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_field_values_field_definition_id_fkey"
            columns: ["field_definition_id"]
            isOneToOne: false
            referencedRelation: "custom_field_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      email_activity_events: {
        Row: {
          created_at: string | null
          email_id: string
          id: string
          payload: Json
          timestamp: string | null
          type: Database["public"]["Enums"]["email_activity_event"]
        }
        Insert: {
          created_at?: string | null
          email_id: string
          id?: string
          payload: Json
          timestamp?: string | null
          type: Database["public"]["Enums"]["email_activity_event"]
        }
        Update: {
          created_at?: string | null
          email_id?: string
          id?: string
          payload?: Json
          timestamp?: string | null
          type?: Database["public"]["Enums"]["email_activity_event"]
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "emails"
            referencedColumns: ["id"]
          },
        ]
      }
      email_metrics: {
        Row: {
          bounce_rate: number
          bounces: number
          campaign_id: string
          click_rate: number
          date: string
          emails_sent: number
          link_clicks: number
          open_rate: number
          opens: number
          replies: number
          reply_rate: number
          scheduled: number
          unsubscribe_rate: number
          unsubscribes: number
          workspace_id: string
        }
        Insert: {
          bounce_rate: number
          bounces: number
          campaign_id: string
          click_rate: number
          date: string
          emails_sent: number
          link_clicks: number
          open_rate: number
          opens: number
          replies: number
          reply_rate: number
          scheduled: number
          unsubscribe_rate: number
          unsubscribes: number
          workspace_id: string
        }
        Update: {
          bounce_rate?: number
          bounces?: number
          campaign_id?: string
          click_rate?: number
          date?: string
          emails_sent?: number
          link_clicks?: number
          open_rate?: number
          opens?: number
          replies?: number
          reply_rate?: number
          scheduled?: number
          unsubscribe_rate?: number
          unsubscribes?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_metrics_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_proxies: {
        Row: {
          created_at: string
          ec2_instance_id: string | null
          id: string
          ip_address: string | null
          is_running: boolean
          last_rotated_at: string | null
          status: Database["public"]["Enums"]["email_proxy_status"]
          updated_at: string
          workspace_id: string | null
        }
        Insert: {
          created_at?: string
          ec2_instance_id?: string | null
          id?: string
          ip_address?: string | null
          is_running?: boolean
          last_rotated_at?: string | null
          status?: Database["public"]["Enums"]["email_proxy_status"]
          updated_at?: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string
          ec2_instance_id?: string | null
          id?: string
          ip_address?: string | null
          is_running?: boolean
          last_rotated_at?: string | null
          status?: Database["public"]["Enums"]["email_proxy_status"]
          updated_at?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_proxies_workspaces_FK"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_responses: {
        Row: {
          created_at: string
          date: string | null
          id: string
          mailbox_id: string
          message_id: string
          processed_at: string | null
          source: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          date?: string | null
          id?: string
          mailbox_id: string
          message_id: string
          processed_at?: string | null
          source: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          date?: string | null
          id?: string
          mailbox_id?: string
          message_id?: string
          processed_at?: string | null
          source?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_responses_mailbox_id_fkey"
            columns: ["mailbox_id"]
            isOneToOne: false
            referencedRelation: "mailboxes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_responses_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_test_prompts: {
        Row: {
          body_prompt: string | null
          campaign_id: string | null
          created_at: string
          cta_preference:
            | Database["public"]["Enums"]["cta_link_preference"]
            | null
          description: string | null
          email_prompt_type:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          example_body: string | null
          example_body_video: string | null
          example_recipient: string | null
          example_sender: string | null
          example_subject: string | null
          example_subject_video: string | null
          freeform_body_prompt: string | null
          freeform_subject_prompt: string | null
          id: string
          index: number
          is_video_email: boolean | null
          name: string
          prompt_type: Database["public"]["Enums"]["prompt_type_status"]
          subject_prompt: string | null
          use_literal_template: boolean
          video_body_prompt: string | null
          video_subject_prompt: string | null
          workspace_id: string | null
        }
        Insert: {
          body_prompt?: string | null
          campaign_id?: string | null
          created_at?: string
          cta_preference?:
            | Database["public"]["Enums"]["cta_link_preference"]
            | null
          description?: string | null
          email_prompt_type?:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          example_body?: string | null
          example_body_video?: string | null
          example_recipient?: string | null
          example_sender?: string | null
          example_subject?: string | null
          example_subject_video?: string | null
          freeform_body_prompt?: string | null
          freeform_subject_prompt?: string | null
          id?: string
          index: number
          is_video_email?: boolean | null
          name: string
          prompt_type: Database["public"]["Enums"]["prompt_type_status"]
          subject_prompt?: string | null
          use_literal_template?: boolean
          video_body_prompt?: string | null
          video_subject_prompt?: string | null
          workspace_id?: string | null
        }
        Update: {
          body_prompt?: string | null
          campaign_id?: string | null
          created_at?: string
          cta_preference?:
            | Database["public"]["Enums"]["cta_link_preference"]
            | null
          description?: string | null
          email_prompt_type?:
            | Database["public"]["Enums"]["contact_next_action"]
            | null
          example_body?: string | null
          example_body_video?: string | null
          example_recipient?: string | null
          example_sender?: string | null
          example_subject?: string | null
          example_subject_video?: string | null
          freeform_body_prompt?: string | null
          freeform_subject_prompt?: string | null
          id?: string
          index?: number
          is_video_email?: boolean | null
          use_literal_template?: boolean
          name?: string
          prompt_type?: Database["public"]["Enums"]["prompt_type_status"]
          subject_prompt?: string | null
          video_body_prompt?: string | null
          video_subject_prompt?: string | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_test_prompts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_test_prompts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      email_tests: {
        Row: {
          campaign_id: string
          created_at: string
          email: Json
          id: string
          recipient_email: string
          status: Database["public"]["Enums"]["email_test_status"]
          video_generation_job_id: string | null
          workspace_id: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          email: Json
          id?: string
          recipient_email: string
          status?: Database["public"]["Enums"]["email_test_status"]
          video_generation_job_id?: string | null
          workspace_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: Json
          id?: string
          recipient_email?: string
          status?: Database["public"]["Enums"]["email_test_status"]
          video_generation_job_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_tests_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_tests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      emails: {
        Row: {
          bcc_email: string[] | null
          body_html: string | null
          body_psychology:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          body_test_prompt_id: string | null
          body_text: string | null
          buyer_persona_name: string | null
          campaign_id: string | null
          cc_email: string[] | null
          contact_id: string | null
          created_at: string
          date: string | null
          error: string | null
          from_email: string
          has_attachments: boolean
          headers: Json | null
          id: string
          mailbox_id: string
          message_id: string | null
          parent_email_id: string | null
          positivity: number | null
          question_count: number | null
          reading_level: number | null
          received_at: string | null
          references: string | null
          reply_to: string[] | null
          seller_persona_id: string | null
          send_at: string | null
          sent_at: string | null
          sentiments: string[] | null
          sequence_number: number | null
          source: string | null
          spam_word_count: number | null
          status: Database["public"]["Enums"]["email_status"]
          subject: string | null
          subject_length: number | null
          subject_psychology:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          subject_test_prompt_id: string | null
          to_email: string[] | null
          updated_at: string
          word_count: number | null
          workspace_id: string
        }
        Insert: {
          bcc_email?: string[] | null
          body_html?: string | null
          body_psychology?:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          body_test_prompt_id?: string | null
          body_text?: string | null
          buyer_persona_name?: string | null
          campaign_id?: string | null
          cc_email?: string[] | null
          contact_id?: string | null
          created_at?: string
          date?: string | null
          error?: string | null
          from_email: string
          has_attachments?: boolean
          headers?: Json | null
          id?: string
          mailbox_id: string
          message_id?: string | null
          parent_email_id?: string | null
          positivity?: number | null
          question_count?: number | null
          reading_level?: number | null
          received_at?: string | null
          references?: string | null
          reply_to?: string[] | null
          seller_persona_id?: string | null
          send_at?: string | null
          sent_at?: string | null
          sentiments?: string[] | null
          sequence_number?: number | null
          source?: string | null
          spam_word_count?: number | null
          status?: Database["public"]["Enums"]["email_status"]
          subject?: string | null
          subject_length?: number | null
          subject_psychology?:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          subject_test_prompt_id?: string | null
          to_email?: string[] | null
          updated_at?: string
          word_count?: number | null
          workspace_id: string
        }
        Update: {
          bcc_email?: string[] | null
          body_html?: string | null
          body_psychology?:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          body_test_prompt_id?: string | null
          body_text?: string | null
          buyer_persona_name?: string | null
          campaign_id?: string | null
          cc_email?: string[] | null
          contact_id?: string | null
          created_at?: string
          date?: string | null
          error?: string | null
          from_email?: string
          has_attachments?: boolean
          headers?: Json | null
          id?: string
          mailbox_id?: string
          message_id?: string | null
          parent_email_id?: string | null
          positivity?: number | null
          question_count?: number | null
          reading_level?: number | null
          received_at?: string | null
          references?: string | null
          reply_to?: string[] | null
          seller_persona_id?: string | null
          send_at?: string | null
          sent_at?: string | null
          sentiments?: string[] | null
          sequence_number?: number | null
          source?: string | null
          spam_word_count?: number | null
          status?: Database["public"]["Enums"]["email_status"]
          subject?: string | null
          subject_length?: number | null
          subject_psychology?:
            | Database["public"]["Enums"]["email_psychology"]
            | null
          subject_test_prompt_id?: string | null
          to_email?: string[] | null
          updated_at?: string
          word_count?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emails_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_email_test_prompts_FK"
            columns: ["body_test_prompt_id"]
            isOneToOne: false
            referencedRelation: "email_test_prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_email_test_prompts_FK_1"
            columns: ["subject_test_prompt_id"]
            isOneToOne: false
            referencedRelation: "email_test_prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_mailbox_id_fkey"
            columns: ["mailbox_id"]
            isOneToOne: false
            referencedRelation: "mailboxes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_parent_email_id_fkey"
            columns: ["parent_email_id"]
            isOneToOne: false
            referencedRelation: "emails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_seller_persona_id_fkey"
            columns: ["seller_persona_id"]
            isOneToOne: false
            referencedRelation: "seller_personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emails_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      error_messages: {
        Row: {
          created_at: string
          error_message: string
          feature: string
          id: string
          is_resolved: boolean | null
          last_refreshed_at: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          error_message: string
          feature: string
          id?: string
          is_resolved?: boolean | null
          last_refreshed_at?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          error_message?: string
          feature?: string
          id?: string
          is_resolved?: boolean | null
          last_refreshed_at?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "error_messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hubspot_auth: {
        Row: {
          access_token: string
          app_id: string
          contact_fields: Json | null
          created_at: string
          hub_domain: string
          hub_id: string
          id: string
          last_refreshed_at: string
          last_synced_at: string | null
          lead_status_field: string | null
          linkedin_url_field: string | null
          refresh_token: string
          sync_status: Database["public"]["Enums"]["generic_status"]
          updated_at: string
          user_email: string
          workspace_id: string
        }
        Insert: {
          access_token: string
          app_id: string
          contact_fields?: Json | null
          created_at?: string
          hub_domain: string
          hub_id: string
          id?: string
          last_refreshed_at?: string
          last_synced_at?: string | null
          lead_status_field?: string | null
          linkedin_url_field?: string | null
          refresh_token: string
          sync_status?: Database["public"]["Enums"]["generic_status"]
          updated_at?: string
          user_email: string
          workspace_id: string
        }
        Update: {
          access_token?: string
          app_id?: string
          contact_fields?: Json | null
          created_at?: string
          hub_domain?: string
          hub_id?: string
          id?: string
          last_refreshed_at?: string
          last_synced_at?: string | null
          lead_status_field?: string | null
          linkedin_url_field?: string | null
          refresh_token?: string
          sync_status?: Database["public"]["Enums"]["generic_status"]
          updated_at?: string
          user_email?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hubspot_auth_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hubspot_contact_lists: {
        Row: {
          created_at: string
          id: string
          last_refreshed_at: string
          list_id: number
          name: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_refreshed_at?: string
          list_id: number
          name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_refreshed_at?: string
          list_id?: number
          name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hubspot_contact_lists_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hubspot_contacts: {
        Row: {
          address: string | null
          city: string | null
          company: string | null
          contact_id: string
          created_at: string
          email: string | null
          firstname: string | null
          id: string
          jobtitle: string | null
          last_refreshed_at: string
          lastname: string | null
          linkedin_url: string | null
          list_id: number | null
          phone: string | null
          state: string | null
          updated_at: string
          workspace_id: string
          zip: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          company?: string | null
          contact_id: string
          created_at?: string
          email?: string | null
          firstname?: string | null
          id?: string
          jobtitle?: string | null
          last_refreshed_at?: string
          lastname?: string | null
          linkedin_url?: string | null
          list_id?: number | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          workspace_id: string
          zip?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          company?: string | null
          contact_id?: string
          created_at?: string
          email?: string | null
          firstname?: string | null
          id?: string
          jobtitle?: string | null
          last_refreshed_at?: string
          lastname?: string | null
          linkedin_url?: string | null
          list_id?: number | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          workspace_id?: string
          zip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hubspot_contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hubspot_sync_log_details: {
        Row: {
          contact_id: string
          created_at: string
          exception_details: string
          id: string
          last_refreshed_at: string
          status: string
          sync_log_id: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          exception_details: string
          id?: string
          last_refreshed_at?: string
          status: string
          sync_log_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          exception_details?: string
          id?: string
          last_refreshed_at?: string
          status?: string
          sync_log_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hubspot_sync_log_details_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hubspot_sync_logs: {
        Row: {
          created_at: string
          exception_details: string
          id: string
          last_refreshed_at: string
          status: string
          sync_entity: string
          sync_type: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          exception_details: string
          id?: string
          last_refreshed_at?: string
          status: string
          sync_entity: string
          sync_type: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          exception_details?: string
          id?: string
          last_refreshed_at?: string
          status?: string
          sync_entity?: string
          sync_type?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hubspot_sync_logs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      imported_contacts: {
        Row: {
          company_name: string | null
          country: string | null
          created_at: string
          custom_data: Json | null
          email: string | null
          first_name: string | null
          id: string
          job_title: string | null
          last_name: string | null
          linkedin_url: string | null
          list_id: string
          name: string | null
          phone_number: string | null
          updated_at: string
          website_url: string | null
          workspace_id: string
        }
        Insert: {
          company_name?: string | null
          country?: string | null
          created_at?: string
          custom_data?: Json | null
          email?: string | null
          first_name?: string | null
          id?: string
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          list_id: string
          name?: string | null
          phone_number?: string | null
          updated_at?: string
          website_url?: string | null
          workspace_id: string
        }
        Update: {
          company_name?: string | null
          country?: string | null
          created_at?: string
          custom_data?: Json | null
          email?: string | null
          first_name?: string | null
          id?: string
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          list_id?: string
          name?: string | null
          phone_number?: string | null
          updated_at?: string
          website_url?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "imported_contacts_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imported_contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      imported_domains: {
        Row: {
          company_linkedin_url: string | null
          company_name: string | null
          created_at: string
          id: string
          list_id: string
          name: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          company_linkedin_url?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          list_id: string
          name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          company_linkedin_url?: string | null
          company_name?: string | null
          created_at?: string
          id?: string
          list_id?: string
          name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "imported_domains_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imported_domains_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted: boolean
          created_at: string
          email: string
          expires_at: string
          id: string
          inviter_id: string
          role: Database["public"]["Enums"]["workspace_role"]
          token: string
          workspace_id: string
        }
        Insert: {
          accepted?: boolean
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          inviter_id: string
          role: Database["public"]["Enums"]["workspace_role"]
          token: string
          workspace_id: string
        }
        Update: {
          accepted?: boolean
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          inviter_id?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_page_info: {
        Row: {
          created_at: string
          data: Json | null
          email: string
          id: string
          updated_at: string
          url: string | null
        }
        Insert: {
          created_at?: string
          data?: Json | null
          email: string
          id?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          data?: Json | null
          email?: string
          id?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      lead_activities: {
        Row: {
          activity_data: Json
          activity_type: Database["public"]["Enums"]["lead_activity_type"]
          campaign_id: string | null
          contact_id: string
          created_at: string | null
          crm_lead_id: string | null
          email_id: string | null
          id: string
          occurred_at: string | null
          processed_for_scoring: boolean | null
          score_points: number | null
          workflow_id: string | null
          workspace_id: string
        }
        Insert: {
          activity_data: Json
          activity_type: Database["public"]["Enums"]["lead_activity_type"]
          campaign_id?: string | null
          contact_id: string
          created_at?: string | null
          crm_lead_id?: string | null
          email_id?: string | null
          id?: string
          occurred_at?: string | null
          processed_for_scoring?: boolean | null
          score_points?: number | null
          workflow_id?: string | null
          workspace_id: string
        }
        Update: {
          activity_data?: Json
          activity_type?: Database["public"]["Enums"]["lead_activity_type"]
          campaign_id?: string | null
          contact_id?: string
          created_at?: string | null
          crm_lead_id?: string | null
          email_id?: string | null
          id?: string
          occurred_at?: string | null
          processed_for_scoring?: boolean | null
          score_points?: number | null
          workflow_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_activities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activities_crm_lead_id_fkey"
            columns: ["crm_lead_id"]
            isOneToOne: false
            referencedRelation: "crm_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activities_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "emails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activities_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "campaign_workflows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_activities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_scores: {
        Row: {
          contact_id: string
          created_at: string | null
          current_score: number
          id: string
          last_activity_at: string | null
          last_decay_at: string | null
          lifetime_score: number
          score_type: Database["public"]["Enums"]["lead_score_type"]
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string | null
          current_score?: number
          id?: string
          last_activity_at?: string | null
          last_decay_at?: string | null
          lifetime_score?: number
          score_type: Database["public"]["Enums"]["lead_score_type"]
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string | null
          current_score?: number
          id?: string
          last_activity_at?: string | null
          last_decay_at?: string | null
          lifetime_score?: number
          score_type?: Database["public"]["Enums"]["lead_score_type"]
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_scores_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_scores_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_scoring_rules: {
        Row: {
          activity_type: Database["public"]["Enums"]["lead_activity_type"]
          conditions: Json | null
          created_at: string | null
          decay_rate: number | null
          id: string
          is_active: boolean | null
          max_occurrences: number | null
          name: string
          points: number
          score_type: Database["public"]["Enums"]["lead_score_type"]
          time_window_hours: number | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          activity_type: Database["public"]["Enums"]["lead_activity_type"]
          conditions?: Json | null
          created_at?: string | null
          decay_rate?: number | null
          id?: string
          is_active?: boolean | null
          max_occurrences?: number | null
          name: string
          points: number
          score_type: Database["public"]["Enums"]["lead_score_type"]
          time_window_hours?: number | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          activity_type?: Database["public"]["Enums"]["lead_activity_type"]
          conditions?: Json | null
          created_at?: string | null
          decay_rate?: number | null
          id?: string
          is_active?: boolean | null
          max_occurrences?: number | null
          name?: string
          points?: number
          score_type?: Database["public"]["Enums"]["lead_score_type"]
          time_window_hours?: number | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_scoring_rules_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      intent_classifications: {
        Row: {
          confidence: number
          country: string | null
          created_at: string
          decision_maker: boolean
          id: string
          is_buyer: boolean
          is_hiring_employee: boolean
          is_vendor_or_bde: boolean
          model: string
          post_id: string
          prompt_version: string
          raw_response: Json | null
          reason: string
          service_needed: string
          stage: string
        }
        Insert: {
          confidence: number
          country?: string | null
          created_at?: string
          decision_maker: boolean
          id?: string
          is_buyer: boolean
          is_hiring_employee: boolean
          is_vendor_or_bde: boolean
          model: string
          post_id: string
          prompt_version: string
          raw_response?: Json | null
          reason: string
          service_needed: string
          stage: string
        }
        Update: {
          confidence?: number
          country?: string | null
          created_at?: string
          decision_maker?: boolean
          id?: string
          is_buyer?: boolean
          is_hiring_employee?: boolean
          is_vendor_or_bde?: boolean
          model?: string
          post_id?: string
          prompt_version?: string
          raw_response?: Json | null
          reason?: string
          service_needed?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "intent_classifications_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "intent_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      intent_posts: {
        Row: {
          author_headline: string | null
          author_name: string | null
          author_url: string
          campaign_id: string
          created_at: string
          found_by_keyword: string
          id: string
          post_text: string
          post_url: string
          post_urn: string | null
          posted_at_est: string
          posted_at_raw: string
          reject_reason: string | null
          status: Database["public"]["Enums"]["intent_post_status"]
        }
        Insert: {
          author_headline?: string | null
          author_name?: string | null
          author_url: string
          campaign_id: string
          created_at?: string
          found_by_keyword: string
          id?: string
          post_text: string
          post_url: string
          post_urn?: string | null
          posted_at_est: string
          posted_at_raw: string
          reject_reason?: string | null
          status?: Database["public"]["Enums"]["intent_post_status"]
        }
        Update: {
          author_headline?: string | null
          author_name?: string | null
          author_url?: string
          campaign_id?: string
          created_at?: string
          found_by_keyword?: string
          id?: string
          post_text?: string
          post_url?: string
          post_urn?: string | null
          posted_at_est?: string
          posted_at_raw?: string
          reject_reason?: string | null
          status?: Database["public"]["Enums"]["intent_post_status"]
        }
        Relationships: [
          {
            foreignKeyName: "intent_posts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_accounts: {
        Row: {
          email: string
          id: string
          linkedin_account_type: Database["public"]["Enums"]["linkedin_account_type"]
          linkedin_connect_used: number
          linkedin_follow_used: number
          linkedin_interact_used: number
          linkedin_leadsearch_used: number
          linkedin_message_used: number
          linkedin_url: string
          reference_id: string
          usage_reset_date: string
          workspace_id: string
        }
        Insert: {
          email: string
          id?: string
          linkedin_account_type?: Database["public"]["Enums"]["linkedin_account_type"]
          linkedin_connect_used?: number
          linkedin_follow_used?: number
          linkedin_interact_used?: number
          linkedin_leadsearch_used?: number
          linkedin_message_used?: number
          linkedin_url: string
          reference_id: string
          usage_reset_date?: string
          workspace_id: string
        }
        Update: {
          email?: string
          id?: string
          linkedin_account_type?: Database["public"]["Enums"]["linkedin_account_type"]
          linkedin_connect_used?: number
          linkedin_follow_used?: number
          linkedin_interact_used?: number
          linkedin_leadsearch_used?: number
          linkedin_message_used?: number
          linkedin_url?: string
          reference_id?: string
          usage_reset_date?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkedin_accounts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_action_log: {
        Row: {
          account_id: string
          action_type: Database["public"]["Enums"]["linkedin_action_type"]
          campaign_id: string | null
          created_at: string
          error_message: string | null
          id: string
          idempotency_key: string | null
          metadata: Json | null
          status: Database["public"]["Enums"]["linkedin_action_status"]
          target_url: string | null
        }
        Insert: {
          account_id: string
          action_type: Database["public"]["Enums"]["linkedin_action_type"]
          campaign_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          status?: Database["public"]["Enums"]["linkedin_action_status"]
          target_url?: string | null
        }
        Update: {
          account_id?: string
          action_type?: Database["public"]["Enums"]["linkedin_action_type"]
          campaign_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          status?: Database["public"]["Enums"]["linkedin_action_status"]
          target_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "linkedin_action_log_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "linkedin_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkedin_action_log_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      linkedin_seller_personas: {
        Row: {
          created_at: string
          linkedin_account_id: string
          seller_persona_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          linkedin_account_id: string
          seller_persona_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          linkedin_account_id?: string
          seller_persona_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkedin_seller_personas_linkedin_account_id_fkey"
            columns: ["linkedin_account_id"]
            isOneToOne: false
            referencedRelation: "linkedin_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkedin_seller_personas_seller_persona_id_fkey"
            columns: ["seller_persona_id"]
            isOneToOne: false
            referencedRelation: "seller_personas"
            referencedColumns: ["id"]
          },
        ]
      }
      lists: {
        Row: {
          created_at: string
          custom_fields: string[] | null
          id: string
          import_error: string | null
          import_status:
            | Database["public"]["Enums"]["contact_list_import_status"]
            | null
          mapped_columns: Json | null
          name: string
          type: Database["public"]["Enums"]["list_type"] | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          custom_fields?: string[] | null
          id?: string
          import_error?: string | null
          import_status?:
            | Database["public"]["Enums"]["contact_list_import_status"]
            | null
          mapped_columns?: Json | null
          name: string
          type?: Database["public"]["Enums"]["list_type"] | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          custom_fields?: string[] | null
          id?: string
          import_error?: string | null
          import_status?:
            | Database["public"]["Enums"]["contact_list_import_status"]
            | null
          mapped_columns?: Json | null
          name?: string
          type?: Database["public"]["Enums"]["list_type"] | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lists_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      mailbox_seller_personas: {
        Row: {
          created_at: string
          mailbox_id: string
          seller_persona_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          mailbox_id: string
          seller_persona_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          mailbox_id?: string
          seller_persona_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mailbox_seller_personas_mailbox_id_fkey"
            columns: ["mailbox_id"]
            isOneToOne: false
            referencedRelation: "mailboxes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mailbox_seller_personas_seller_persona_id_fkey"
            columns: ["seller_persona_id"]
            isOneToOne: false
            referencedRelation: "seller_personas"
            referencedColumns: ["id"]
          },
        ]
      }
      mailboxes: {
        Row: {
          access_token: string | null
          consecutive_error_count: number
          created_at: string
          deleted_at: string | null
          email: string
          email_proxy_id: string | null
          error: string | null
          id: string
          imap_host: string
          imap_password: string | null
          imap_port: number
          imap_username: string | null
          last_disconnected_at: string | null
          last_refreshed_at: string
          leadwarm_email_id: string | null
          provider: Database["public"]["Enums"]["mailbox_provider"]
          refresh_token: string | null
          smtp_host: string
          smtp_password: string | null
          smtp_port: number
          smtp_username: string | null
          status: Database["public"]["Enums"]["mailbox_status"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          access_token?: string | null
          consecutive_error_count?: number
          created_at?: string
          deleted_at?: string | null
          email: string
          email_proxy_id?: string | null
          error?: string | null
          id?: string
          imap_host: string
          imap_password?: string | null
          imap_port: number
          imap_username?: string | null
          last_disconnected_at?: string | null
          last_refreshed_at?: string
          leadwarm_email_id?: string | null
          provider: Database["public"]["Enums"]["mailbox_provider"]
          refresh_token?: string | null
          smtp_host: string
          smtp_password?: string | null
          smtp_port: number
          smtp_username?: string | null
          status?: Database["public"]["Enums"]["mailbox_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          access_token?: string | null
          consecutive_error_count?: number
          created_at?: string
          deleted_at?: string | null
          email?: string
          email_proxy_id?: string | null
          error?: string | null
          id?: string
          imap_host?: string
          imap_password?: string | null
          imap_port?: number
          imap_username?: string | null
          last_disconnected_at?: string | null
          last_refreshed_at?: string
          leadwarm_email_id?: string | null
          provider?: Database["public"]["Enums"]["mailbox_provider"]
          refresh_token?: string | null
          smtp_host?: string
          smtp_password?: string | null
          smtp_port?: number
          smtp_username?: string | null
          status?: Database["public"]["Enums"]["mailbox_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mailboxes_email_proxies_FK"
            columns: ["email_proxy_id"]
            isOneToOne: false
            referencedRelation: "email_proxies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mailboxes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_plans: {
        Row: {
          ab_tests: number
          advanced_analytics: boolean
          ai_research_credits: number
          annual_price: number
          campaign_credits: number
          chat_support: boolean
          created_at: string
          customer_fit_credits: number
          dedicated_ip_credits: number
          description: string | null
          discount_annually: number
          email_credits: number
          email_warmup_credits: number
          export_capabilities: boolean
          feedback_loop: boolean
          gif_email: boolean
          hubspot_integration: boolean
          id: string
          reachpilot_emails_per_month: number
          reachpilot_leads_per_month: number
          interval: string
          is_deprecated: boolean
          is_enterprise_plan: boolean | null
          is_most_popular: boolean
          lead_enrichment_credits: number
          lead_search_credits: number
          linkedin_campaign: boolean
          linkedin_campaigns: number
          linkedin_connects_per_day: number
          linkedin_credits: number
          linkedin_follows_per_day: number
          linkedin_interacts_per_day: number
          linkedin_lead_credits: number
          linkedin_leadsearch_per_day: number
          linkedin_messages_per_day: number
          linkedin_seats: number
          monthly_price: number
          newsletter: boolean
          plan_level: number
          plan_name: string
          salesforce_integration: boolean
          sdr_cost: string | null
          seat_credits: number
          stripe_product_id: string
          updated_at: string
          uploaded_contacts_per_month: number
          video_credits: number
          video_email: boolean
          visitor_reveal_credits: number
          what_others_typically_charge: string | null
          workspace_credits: number
        }
        Insert: {
          ab_tests?: number
          advanced_analytics?: boolean
          ai_research_credits?: number
          annual_price: number
          campaign_credits: number
          chat_support?: boolean
          created_at?: string
          customer_fit_credits?: number
          dedicated_ip_credits?: number
          description?: string | null
          discount_annually?: number
          email_credits: number
          email_warmup_credits?: number
          export_capabilities?: boolean
          feedback_loop?: boolean
          gif_email?: boolean
          hubspot_integration?: boolean
          id?: string
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          interval?: string
          is_deprecated?: boolean
          is_enterprise_plan?: boolean | null
          is_most_popular?: boolean
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaign?: boolean
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          monthly_price?: number
          newsletter?: boolean
          plan_level?: number
          plan_name: string
          salesforce_integration?: boolean
          sdr_cost?: string | null
          seat_credits?: number
          stripe_product_id: string
          updated_at?: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          video_email?: boolean
          visitor_reveal_credits?: number
          what_others_typically_charge?: string | null
          workspace_credits?: number
        }
        Update: {
          ab_tests?: number
          advanced_analytics?: boolean
          ai_research_credits?: number
          annual_price?: number
          campaign_credits?: number
          chat_support?: boolean
          created_at?: string
          customer_fit_credits?: number
          dedicated_ip_credits?: number
          description?: string | null
          discount_annually?: number
          email_credits?: number
          email_warmup_credits?: number
          export_capabilities?: boolean
          feedback_loop?: boolean
          gif_email?: boolean
          hubspot_integration?: boolean
          id?: string
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          interval?: string
          is_deprecated?: boolean
          is_enterprise_plan?: boolean | null
          is_most_popular?: boolean
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaign?: boolean
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          monthly_price?: number
          newsletter?: boolean
          plan_level?: number
          plan_name?: string
          salesforce_integration?: boolean
          sdr_cost?: string | null
          seat_credits?: number
          stripe_product_id?: string
          updated_at?: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          video_email?: boolean
          visitor_reveal_credits?: number
          what_others_typically_charge?: string | null
          workspace_credits?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          customer_id: string | null
          email: string | null
          first_name: string | null
          has_access: boolean | null
          id: string
          last_name: string | null
          price_id: string | null
          signature: string | null
        }
        Insert: {
          customer_id?: string | null
          email?: string | null
          first_name?: string | null
          has_access?: boolean | null
          id: string
          last_name?: string | null
          price_id?: string | null
          signature?: string | null
        }
        Update: {
          customer_id?: string | null
          email?: string | null
          first_name?: string | null
          has_access?: boolean | null
          id?: string
          last_name?: string | null
          price_id?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      salesforce_auth: {
        Row: {
          access_token: string
          created_at: string
          custom_fields: Json | null
          fields_synced: boolean | null
          id: string
          instance_url: string
          last_refreshed_at: string
          last_synced_at: string | null
          lead_status_field: string | null
          linkedin_url_field: string | null
          refresh_token: string
          sf_user_id: string | null
          sf_user_type: string | null
          standard_fields: Json | null
          sync_status: Database["public"]["Enums"]["generic_status"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          access_token: string
          created_at?: string
          custom_fields?: Json | null
          fields_synced?: boolean | null
          id?: string
          instance_url: string
          last_refreshed_at?: string
          last_synced_at?: string | null
          lead_status_field?: string | null
          linkedin_url_field?: string | null
          refresh_token: string
          sf_user_id?: string | null
          sf_user_type?: string | null
          standard_fields?: Json | null
          sync_status?: Database["public"]["Enums"]["generic_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          access_token?: string
          created_at?: string
          custom_fields?: Json | null
          fields_synced?: boolean | null
          id?: string
          instance_url?: string
          last_refreshed_at?: string
          last_synced_at?: string | null
          lead_status_field?: string | null
          linkedin_url_field?: string | null
          refresh_token?: string
          sf_user_id?: string | null
          sf_user_type?: string | null
          standard_fields?: Json | null
          sync_status?: Database["public"]["Enums"]["generic_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salesforce_auth_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      salesforce_campaign_members: {
        Row: {
          account_id: string | null
          campaign_id: string
          campaign_member_id: string
          contact_id: string | null
          created_at: string
          description: string | null
          email: string | null
          id: string
          is_deleted: boolean | null
          last_refreshed_at: string
          lead_id: string | null
          linkedin_url: string | null
          name: string | null
          status: string | null
          title: string | null
          type: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          account_id?: string | null
          campaign_id: string
          campaign_member_id: string
          contact_id?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_deleted?: boolean | null
          last_refreshed_at?: string
          lead_id?: string | null
          linkedin_url?: string | null
          name?: string | null
          status?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          account_id?: string | null
          campaign_id?: string
          campaign_member_id?: string
          contact_id?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_deleted?: boolean | null
          last_refreshed_at?: string
          lead_id?: string | null
          linkedin_url?: string | null
          name?: string | null
          status?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salesforce_campaign_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      salesforce_campaigns: {
        Row: {
          campaign_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          is_deleted: boolean | null
          last_refreshed_at: string
          name: string
          status: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean | null
          last_refreshed_at?: string
          name: string
          status?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean | null
          last_refreshed_at?: string
          name?: string
          status?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salesforce_campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      salesforce_sync_logs: {
        Row: {
          created_at: string
          exception_details: string
          id: string
          last_refreshed_at: string
          status: string
          sync_entity: string
          sync_type: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          exception_details: string
          id?: string
          last_refreshed_at?: string
          status: string
          sync_entity: string
          sync_type: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          exception_details?: string
          id?: string
          last_refreshed_at?: string
          status?: string
          sync_entity?: string
          sync_type?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salesforce_sync_logs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      scraper_leads: {
        Row: {
          buying_signals: Json
          campaign_id: string | null
          company_name: string
          confidence: number
          contact_id: string | null
          contacted_at: string | null
          country: string | null
          created_at: string
          crm_lead_id: string | null
          dedupe_key: string | null
          domain: string | null
          email: string | null
          email_status: string
          first_name: string | null
          funded: boolean
          funding_amount: string | null
          funding_amount_usd: number | null
          funding_date: string | null
          funding_round: string | null
          id: string
          last_name: string | null
          linkedin_search_url: string | null
          linkedin_url: string | null
          need_summary: string
          prompt_version: string
          raw_item_id: string | null
          reason: string
          role: string | null
          score: number
          service_match: string
          signal_date: string
          source: string
          source_url: string
          status: string
          tier: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          buying_signals?: Json
          campaign_id?: string | null
          company_name: string
          confidence?: number
          contact_id?: string | null
          contacted_at?: string | null
          country?: string | null
          created_at?: string
          crm_lead_id?: string | null
          dedupe_key?: string | null
          domain?: string | null
          email?: string | null
          email_status?: string
          first_name?: string | null
          funded?: boolean
          funding_amount?: string | null
          funding_amount_usd?: number | null
          funding_date?: string | null
          funding_round?: string | null
          id?: string
          last_name?: string | null
          linkedin_search_url?: string | null
          linkedin_url?: string | null
          need_summary: string
          prompt_version: string
          raw_item_id?: string | null
          reason: string
          role?: string | null
          score?: number
          service_match: string
          signal_date: string
          source: string
          source_url: string
          status?: string
          tier: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          buying_signals?: Json
          campaign_id?: string | null
          company_name?: string
          confidence?: number
          contact_id?: string | null
          contacted_at?: string | null
          country?: string | null
          created_at?: string
          crm_lead_id?: string | null
          dedupe_key?: string | null
          domain?: string | null
          email?: string | null
          email_status?: string
          first_name?: string | null
          funded?: boolean
          funding_amount?: string | null
          funding_amount_usd?: number | null
          funding_date?: string | null
          funding_round?: string | null
          id?: string
          last_name?: string | null
          linkedin_search_url?: string | null
          linkedin_url?: string | null
          need_summary?: string
          prompt_version?: string
          raw_item_id?: string | null
          reason?: string
          role?: string | null
          score?: number
          service_match?: string
          signal_date?: string
          source?: string
          source_url?: string
          status?: string
          tier?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: []
      }
      scraper_page_cache: {
        Row: {
          content_text: string
          created_at: string
          domain: string
          expires_at: string
          status_code: number
          url: string
          url_hash: string
        }
        Insert: {
          content_text: string
          created_at?: string
          domain: string
          expires_at: string
          status_code?: number
          url: string
          url_hash: string
        }
        Update: {
          content_text?: string
          created_at?: string
          domain?: string
          expires_at?: string
          status_code?: number
          url?: string
          url_hash?: string
        }
        Relationships: []
      }
      scraper_raw_items: {
        Row: {
          created_at: string
          external_id: string
          id: string
          meta: Json
          posted_at: string
          processed: boolean
          processing_error: string | null
          prompt_version: string | null
          source: string
          source_url: string
          text: string
          title: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          external_id: string
          id?: string
          meta?: Json
          posted_at: string
          processed?: boolean
          processing_error?: string | null
          prompt_version?: string | null
          source: string
          source_url: string
          text: string
          title: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          external_id?: string
          id?: string
          meta?: Json
          posted_at?: string
          processed?: boolean
          processing_error?: string | null
          prompt_version?: string | null
          source?: string
          source_url?: string
          text?: string
          title?: string
          workspace_id?: string
        }
        Relationships: []
      }
      scraper_runs: {
        Row: {
          errors: Json
          finished_at: string | null
          id: string
          items_classified: number
          items_fetched: number
          items_new: number
          job_type: string
          leads_created: number
          leads_skipped_dedupe: number
          started_at: string
          status: string
          trigger_type: string
          workspace_id: string
        }
        Insert: {
          errors?: Json
          finished_at?: string | null
          id?: string
          items_classified?: number
          items_fetched?: number
          items_new?: number
          job_type: string
          leads_created?: number
          leads_skipped_dedupe?: number
          started_at?: string
          status?: string
          trigger_type?: string
          workspace_id: string
        }
        Update: {
          errors?: Json
          finished_at?: string | null
          id?: string
          items_classified?: number
          items_fetched?: number
          items_new?: number
          job_type?: string
          leads_created?: number
          leads_skipped_dedupe?: number
          started_at?: string
          status?: string
          trigger_type?: string
          workspace_id?: string
        }
        Relationships: []
      }
      seller_personas: {
        Row: {
          company_name: string
          company_phone_number: string | null
          company_url: string
          created_at: string
          email_psychology:
            | Database["public"]["Enums"]["email_psychology"][]
            | null
          goals: string[] | null
          id: string
          linkedin_url: string | null
          meeting_url: string | null
          name: string
          owner_email: string | null
          photo_url: string | null
          product_description: string | null
          responsibilities: string[] | null
          signature_html: string
          signature_text: string
          title: string
          tone: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          company_name: string
          company_phone_number?: string | null
          company_url: string
          created_at?: string
          email_psychology?:
            | Database["public"]["Enums"]["email_psychology"][]
            | null
          goals?: string[] | null
          id?: string
          linkedin_url?: string | null
          meeting_url?: string | null
          name: string
          owner_email?: string | null
          photo_url?: string | null
          product_description?: string | null
          responsibilities?: string[] | null
          signature_html: string
          signature_text: string
          title: string
          tone?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          company_name?: string
          company_phone_number?: string | null
          company_url?: string
          created_at?: string
          email_psychology?:
            | Database["public"]["Enums"]["email_psychology"][]
            | null
          goals?: string[] | null
          id?: string
          linkedin_url?: string | null
          meeting_url?: string | null
          name?: string
          owner_email?: string | null
          photo_url?: string | null
          product_description?: string | null
          responsibilities?: string[] | null
          signature_html?: string
          signature_text?: string
          title?: string
          tone?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_personas_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      stage_transitions: {
        Row: {
          conditions: Json | null
          created_at: string | null
          delay_hours: number | null
          from_stage_id: string
          id: string
          is_active: boolean | null
          priority: number | null
          to_stage_id: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at: string | null
        }
        Insert: {
          conditions?: Json | null
          created_at?: string | null
          delay_hours?: number | null
          from_stage_id: string
          id?: string
          is_active?: boolean | null
          priority?: number | null
          to_stage_id?: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at?: string | null
        }
        Update: {
          conditions?: Json | null
          created_at?: string | null
          delay_hours?: number | null
          from_stage_id?: string
          id?: string
          is_active?: boolean | null
          priority?: number | null
          to_stage_id?: string | null
          trigger_event?: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stage_transitions_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stage_transitions_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      stop_sequence_for_leads: {
        Row: {
          campaign_id: string
          created_at: string
          email: string | null
          id: string
          workspace_id: string
        }
        Insert: {
          campaign_id?: string
          created_at?: string
          email?: string | null
          id?: string
          workspace_id?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: string | null
          id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stop_sequence_for_leads_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stop_sequence_for_leads_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_credit_products: {
        Row: {
          created_at: string
          id: string
          internal_name: string
          minimum_required_plan: string
          name: string
          price_per_unit: number
          stripe_price_id: string
          unit_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          internal_name: string
          minimum_required_plan: string
          name: string
          price_per_unit: number
          stripe_price_id: string
          unit_amount: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          internal_name?: string
          minimum_required_plan?: string
          name?: string
          price_per_unit?: number
          stripe_price_id?: string
          unit_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_credit_products_minimum_required_plan_fkey"
            columns: ["minimum_required_plan"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_credit_usages: {
        Row: {
          ab_tests: number
          ai_research_credits: number
          bundle_credits: number
          campaign_credits: number
          created_at: string
          customer_fit_credits: number
          email_credits: number
          email_warmup_credits: number
          id: number
          reachpilot_emails_per_month: number
          reachpilot_leads_per_month: number
          lead_enrichment_credits: number
          lead_search_credits: number
          linkedin_campaigns: number
          linkedin_connects_per_day: number
          linkedin_credits: number
          linkedin_follows_per_day: number
          linkedin_interacts_per_day: number
          linkedin_lead_credits: number
          linkedin_leadsearch_per_day: number
          linkedin_messages_per_day: number
          linkedin_seats: number
          mailboxes_used: number
          one_time_setup_credits: number
          seat_credits: number
          subscription_id: string
          uploaded_contacts_per_month: number
          video_credits: number
          visitor_reveal_credits: number
          workspace_credits: number
        }
        Insert: {
          ab_tests?: number
          ai_research_credits?: number
          bundle_credits?: number
          campaign_credits?: number
          created_at?: string
          customer_fit_credits?: number
          email_credits?: number
          email_warmup_credits?: number
          id?: number
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          mailboxes_used?: number
          one_time_setup_credits?: number
          seat_credits?: number
          subscription_id: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          visitor_reveal_credits?: number
          workspace_credits?: number
        }
        Update: {
          ab_tests?: number
          ai_research_credits?: number
          bundle_credits?: number
          campaign_credits?: number
          created_at?: string
          customer_fit_credits?: number
          email_credits?: number
          email_warmup_credits?: number
          id?: number
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          mailboxes_used?: number
          one_time_setup_credits?: number
          seat_credits?: number
          subscription_id?: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          visitor_reveal_credits?: number
          workspace_credits?: number
        }
        Relationships: [
          {
            foreignKeyName: "subscription_credit_usages_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_credits: {
        Row: {
          ab_tests: number
          advanced_analytics: boolean
          ai_research_credits: number
          bundle_credits: number | null
          campaign_credits: number
          chat_support: boolean | null
          created_at: string
          customer_fit_credits: number
          dedicated_ip_credits: number
          email_credits: number
          email_warmup_credits: number
          expires_at: string | null
          export_capabilities: boolean
          hubspot_integration: boolean
          id: string
          reachpilot_emails_per_month: number
          reachpilot_leads_per_month: number
          lead_enrichment_credits: number
          lead_search_credits: number
          linkedin_campaigns: number
          linkedin_connects_per_day: number
          linkedin_credits: number
          linkedin_follows_per_day: number
          linkedin_interacts_per_day: number
          linkedin_lead_credits: number
          linkedin_leadsearch_per_day: number
          linkedin_messages_per_day: number
          linkedin_seats: number
          one_time_setup_credits: number | null
          salesforce_integration: boolean
          seat_credits: number
          source: Database["public"]["Enums"]["subscription_credit_source"]
          subscription_id: string
          updated_at: string
          uploaded_contacts_per_month: number
          video_credits: number
          visitor_reveal_credits: number
          workspace_credits: number
        }
        Insert: {
          ab_tests?: number
          advanced_analytics?: boolean
          ai_research_credits?: number
          bundle_credits?: number | null
          campaign_credits?: number
          chat_support?: boolean | null
          created_at?: string
          customer_fit_credits?: number
          dedicated_ip_credits?: number
          email_credits?: number
          email_warmup_credits?: number
          expires_at?: string | null
          export_capabilities?: boolean
          hubspot_integration?: boolean
          id?: string
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          one_time_setup_credits?: number | null
          salesforce_integration?: boolean
          seat_credits?: number
          source?: Database["public"]["Enums"]["subscription_credit_source"]
          subscription_id: string
          updated_at?: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          visitor_reveal_credits?: number
          workspace_credits?: number
        }
        Update: {
          ab_tests?: number
          advanced_analytics?: boolean
          ai_research_credits?: number
          bundle_credits?: number | null
          campaign_credits?: number
          chat_support?: boolean | null
          created_at?: string
          customer_fit_credits?: number
          dedicated_ip_credits?: number
          email_credits?: number
          email_warmup_credits?: number
          expires_at?: string | null
          export_capabilities?: boolean
          hubspot_integration?: boolean
          id?: string
          reachpilot_emails_per_month?: number
          reachpilot_leads_per_month?: number
          lead_enrichment_credits?: number
          lead_search_credits?: number
          linkedin_campaigns?: number
          linkedin_connects_per_day?: number
          linkedin_credits?: number
          linkedin_follows_per_day?: number
          linkedin_interacts_per_day?: number
          linkedin_lead_credits?: number
          linkedin_leadsearch_per_day?: number
          linkedin_messages_per_day?: number
          linkedin_seats?: number
          one_time_setup_credits?: number | null
          salesforce_integration?: boolean
          seat_credits?: number
          source?: Database["public"]["Enums"]["subscription_credit_source"]
          subscription_id?: string
          updated_at?: string
          uploaded_contacts_per_month?: number
          video_credits?: number
          visitor_reveal_credits?: number
          workspace_credits?: number
        }
        Relationships: [
          {
            foreignKeyName: "subscription_credits_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_notifications: {
        Row: {
          feature_name: string
          id: string
          notified_at: string
          subscription_id: string
        }
        Insert: {
          feature_name: string
          id?: string
          notified_at?: string
          subscription_id: string
        }
        Update: {
          feature_name?: string
          id?: string
          notified_at?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_notifications_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          auto_credit_topup: boolean | null
          cancelled_at: string | null
          created_at: string
          end_date: string
          id: string
          is_default: boolean | null
          plan_id: string
          renewal_date: string
          renewal_period: string
          start_date: string
          status: Database["public"]["Enums"]["status_enum"]
          stripe_subscription_id: string | null
          threshold: number | null
          topup_amount: number | null
          updated_at: string
        }
        Insert: {
          auto_credit_topup?: boolean | null
          cancelled_at?: string | null
          created_at?: string
          end_date: string
          id?: string
          is_default?: boolean | null
          plan_id: string
          renewal_date: string
          renewal_period: string
          start_date: string
          status?: Database["public"]["Enums"]["status_enum"]
          stripe_subscription_id?: string | null
          threshold?: number | null
          topup_amount?: number | null
          updated_at?: string
        }
        Update: {
          auto_credit_topup?: boolean | null
          cancelled_at?: string | null
          created_at?: string
          end_date?: string
          id?: string
          is_default?: boolean | null
          plan_id?: string
          renewal_date?: string
          renewal_period?: string
          start_date?: string
          status?: Database["public"]["Enums"]["status_enum"]
          stripe_subscription_id?: string | null
          threshold?: number | null
          topup_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "pricing_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      suppression_settings: {
        Row: {
          campaign_id: string | null
          created_at: string | null
          id: string
          is_workspace_level: boolean
          suppressed_lists: string[]
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string | null
          id?: string
          is_workspace_level?: boolean
          suppressed_lists?: string[]
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string | null
          id?: string
          is_workspace_level?: boolean
          suppressed_lists?: string[]
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppression_settings_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suppression_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      third_party_service_usages: {
        Row: {
          call_count: number
          campaign_id: string
          created_at: string
          endpoint: Database["public"]["Enums"]["third_party_service_endpoint"]
          id: string
          service: Database["public"]["Enums"]["third_party_service"]
          timestamp: string
        }
        Insert: {
          call_count: number
          campaign_id: string
          created_at?: string
          endpoint: Database["public"]["Enums"]["third_party_service_endpoint"]
          id?: string
          service: Database["public"]["Enums"]["third_party_service"]
          timestamp: string
        }
        Update: {
          call_count?: number
          campaign_id?: string
          created_at?: string
          endpoint?: Database["public"]["Enums"]["third_party_service_endpoint"]
          id?: string
          service?: Database["public"]["Enums"]["third_party_service"]
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_apollo_usage_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      tracking_pixels: {
        Row: {
          active: boolean
          allowed_domains: string[] | null
          created_at: string
          custom_domain_id: string | null
          id: string
          name: string
          token: string
          updated_at: string
          visitor_list_id: string | null
          workspace_id: string
        }
        Insert: {
          active?: boolean
          allowed_domains?: string[] | null
          created_at?: string
          custom_domain_id?: string | null
          id?: string
          name: string
          token?: string
          updated_at?: string
          visitor_list_id?: string | null
          workspace_id: string
        }
        Update: {
          active?: boolean
          allowed_domains?: string[] | null
          created_at?: string
          custom_domain_id?: string | null
          id?: string
          name?: string
          token?: string
          updated_at?: string
          visitor_list_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_pixels_custom_domain_id_fkey"
            columns: ["custom_domain_id"]
            isOneToOne: false
            referencedRelation: "custom_domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracking_pixels_visitor_list_id_fkey"
            columns: ["visitor_list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracking_pixels_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      user_app_access_permissions: {
        Row: {
          allow_app_access: boolean
          created_at: string
          email: string
          id: string
        }
        Insert: {
          allow_app_access?: boolean
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          allow_app_access?: boolean
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      video_landing_page_settings: {
        Row: {
          background_color: string
          call_to_action_text: string | null
          call_to_action_url: string | null
          created_at: string | null
          embed_url: string | null
          feature_widgets: Json
          features_background_color: string | null
          features_card_background_color: string | null
          features_card_text_color: string | null
          features_header_color: string | null
          features_show_section: boolean | null
          features_title: string | null
          footer_company_name: string | null
          header_background_gradient: string | null
          header_message: string | null
          header_text_color: string | null
          hero_alternative_meeting_button_text: string | null
          hero_alternative_meeting_url: string | null
          hero_background_gradient: string | null
          hero_banner_image: string
          hero_cta_text_color: string | null
          hero_subtitle: string
          hero_text_color: string | null
          hero_video_url: string
          id: string
          logo_image: string
          logo_text: string | null
          name: string
          primary_button_color: string
          primary_color: string | null
          secondary_color: string | null
          testimonial_widgets: Json
          testimonials_background_color: string | null
          testimonials_card_background_color: string | null
          testimonials_card_text_color: string | null
          testimonials_header_color: string | null
          testimonials_show_section: boolean | null
          testimonials_title: string | null
          updated_at: string | null
          workspace_id: string
        }
        Insert: {
          background_color: string
          call_to_action_text?: string | null
          call_to_action_url?: string | null
          created_at?: string | null
          embed_url?: string | null
          feature_widgets?: Json
          features_background_color?: string | null
          features_card_background_color?: string | null
          features_card_text_color?: string | null
          features_header_color?: string | null
          features_show_section?: boolean | null
          features_title?: string | null
          footer_company_name?: string | null
          header_background_gradient?: string | null
          header_message?: string | null
          header_text_color?: string | null
          hero_alternative_meeting_button_text?: string | null
          hero_alternative_meeting_url?: string | null
          hero_background_gradient?: string | null
          hero_banner_image: string
          hero_cta_text_color?: string | null
          hero_subtitle: string
          hero_text_color?: string | null
          hero_video_url: string
          id?: string
          logo_image: string
          logo_text?: string | null
          name: string
          primary_button_color: string
          primary_color?: string | null
          secondary_color?: string | null
          testimonial_widgets?: Json
          testimonials_background_color?: string | null
          testimonials_card_background_color?: string | null
          testimonials_card_text_color?: string | null
          testimonials_header_color?: string | null
          testimonials_show_section?: boolean | null
          testimonials_title?: string | null
          updated_at?: string | null
          workspace_id: string
        }
        Update: {
          background_color?: string
          call_to_action_text?: string | null
          call_to_action_url?: string | null
          created_at?: string | null
          embed_url?: string | null
          feature_widgets?: Json
          features_background_color?: string | null
          features_card_background_color?: string | null
          features_card_text_color?: string | null
          features_header_color?: string | null
          features_show_section?: boolean | null
          features_title?: string | null
          footer_company_name?: string | null
          header_background_gradient?: string | null
          header_message?: string | null
          header_text_color?: string | null
          hero_alternative_meeting_button_text?: string | null
          hero_alternative_meeting_url?: string | null
          hero_background_gradient?: string | null
          hero_banner_image?: string
          hero_cta_text_color?: string | null
          hero_subtitle?: string
          hero_text_color?: string | null
          hero_video_url?: string
          id?: string
          logo_image?: string
          logo_text?: string | null
          name?: string
          primary_button_color?: string
          primary_color?: string | null
          secondary_color?: string | null
          testimonial_widgets?: Json
          testimonials_background_color?: string | null
          testimonials_card_background_color?: string | null
          testimonials_card_text_color?: string | null
          testimonials_header_color?: string | null
          testimonials_show_section?: boolean | null
          testimonials_title?: string | null
          updated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_workspace"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_contacts: {
        Row: {
          created_at: string
          email: string
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          linkedin_url: string | null
          tracking_pixel_id: string
          visitor_list_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          email: string
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          linkedin_url?: string | null
          tracking_pixel_id: string
          visitor_list_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          linkedin_url?: string | null
          tracking_pixel_id?: string
          visitor_list_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_contacts_tracking_pixel_id_fkey"
            columns: ["tracking_pixel_id"]
            isOneToOne: false
            referencedRelation: "tracking_pixels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitor_contacts_visitor_list_id_fkey"
            columns: ["visitor_list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitor_contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      web_visits: {
        Row: {
          click_events: Json | null
          created_at: string
          domain: string | null
          form_data: Json | null
          hem: Json | null
          id: string
          idle_time: number | null
          mouse_path: Json | null
          page_title: string | null
          path: string | null
          referrer: string | null
          remote_ip: unknown | null
          screen_size: string | null
          scroll_depth: number | null
          search: string | null
          session_id: string | null
          time_on_page_secs: number | null
          timezone: string | null
          tracking_pixel_id: string | null
          user_agent: string | null
          utm: Json | null
          viewport_size: string | null
          workspace_id: string
        }
        Insert: {
          click_events?: Json | null
          created_at?: string
          domain?: string | null
          form_data?: Json | null
          hem?: Json | null
          id?: string
          idle_time?: number | null
          mouse_path?: Json | null
          page_title?: string | null
          path?: string | null
          referrer?: string | null
          remote_ip?: unknown | null
          screen_size?: string | null
          scroll_depth?: number | null
          search?: string | null
          session_id?: string | null
          time_on_page_secs?: number | null
          timezone?: string | null
          tracking_pixel_id?: string | null
          user_agent?: string | null
          utm?: Json | null
          viewport_size?: string | null
          workspace_id: string
        }
        Update: {
          click_events?: Json | null
          created_at?: string
          domain?: string | null
          form_data?: Json | null
          hem?: Json | null
          id?: string
          idle_time?: number | null
          mouse_path?: Json | null
          page_title?: string | null
          path?: string | null
          referrer?: string | null
          remote_ip?: unknown | null
          screen_size?: string | null
          scroll_depth?: number | null
          search?: string | null
          session_id?: string | null
          time_on_page_secs?: number | null
          timezone?: string | null
          tracking_pixel_id?: string | null
          user_agent?: string | null
          utm?: Json | null
          viewport_size?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "web_visits_tracking_pixel_id_fkey"
            columns: ["tracking_pixel_id"]
            isOneToOne: false
            referencedRelation: "tracking_pixels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "web_visits_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_enrollments: {
        Row: {
          contact_id: string
          context: Json | null
          created_at: string | null
          current_stage_entered_at: string | null
          current_stage_id: string | null
          enrolled_at: string | null
          enrollment_source: string | null
          id: string
          next_action_at: string | null
          status: string | null
          updated_at: string | null
          workflow_id: string
        }
        Insert: {
          contact_id: string
          context?: Json | null
          created_at?: string | null
          current_stage_entered_at?: string | null
          current_stage_id?: string | null
          enrolled_at?: string | null
          enrollment_source?: string | null
          id?: string
          next_action_at?: string | null
          status?: string | null
          updated_at?: string | null
          workflow_id: string
        }
        Update: {
          contact_id?: string
          context?: Json | null
          created_at?: string | null
          current_stage_entered_at?: string | null
          current_stage_id?: string | null
          enrolled_at?: string | null
          enrollment_source?: string | null
          id?: string
          next_action_at?: string | null
          status?: string | null
          updated_at?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_enrollments_current_stage_id_fkey"
            columns: ["current_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_enrollments_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "campaign_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_execution_log: {
        Row: {
          enrollment_id: string
          error_message: string | null
          executed_at: string | null
          execution_data: Json | null
          from_stage_id: string | null
          id: string
          success: boolean
          to_stage_id: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
        }
        Insert: {
          enrollment_id: string
          error_message?: string | null
          executed_at?: string | null
          execution_data?: Json | null
          from_stage_id?: string | null
          id?: string
          success: boolean
          to_stage_id?: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
        }
        Update: {
          enrollment_id?: string
          error_message?: string | null
          executed_at?: string | null
          execution_data?: Json | null
          from_stage_id?: string | null
          id?: string
          success?: boolean
          to_stage_id?: string | null
          trigger_event?: Database["public"]["Enums"]["workflow_trigger_event"]
        }
        Relationships: [
          {
            foreignKeyName: "workflow_execution_log_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "workflow_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_execution_log_from_stage_id_fkey"
            columns: ["from_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_execution_log_to_stage_id_fkey"
            columns: ["to_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_stages: {
        Row: {
          configuration: Json
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          position: number
          stage_type: Database["public"]["Enums"]["workflow_stage_type"]
          updated_at: string | null
          workflow_id: string
        }
        Insert: {
          configuration: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          position: number
          stage_type: Database["public"]["Enums"]["workflow_stage_type"]
          updated_at?: string | null
          workflow_id: string
        }
        Update: {
          configuration?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          position?: number
          stage_type?: Database["public"]["Enums"]["workflow_stage_type"]
          updated_at?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_stages_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "campaign_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_triggers: {
        Row: {
          conditions: Json
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          target_stage_id: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at: string | null
          workflow_id: string
          workspace_id: string
        }
        Insert: {
          conditions: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          target_stage_id?: string | null
          trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at?: string | null
          workflow_id: string
          workspace_id: string
        }
        Update: {
          conditions?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          target_stage_id?: string | null
          trigger_event?: Database["public"]["Enums"]["workflow_trigger_event"]
          updated_at?: string | null
          workflow_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_triggers_target_stage_id_fkey"
            columns: ["target_stage_id"]
            isOneToOne: false
            referencedRelation: "workflow_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_triggers_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "campaign_workflows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_triggers_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_column_preferences: {
        Row: {
          column_settings: Json
          created_at: string
          id: string
          table_name: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          column_settings?: Json
          created_at?: string
          id?: string
          table_name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          column_settings?: Json
          created_at?: string
          id?: string
          table_name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_column_preferences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_settings: {
        Row: {
          created_at: string
          id: string
          max_emails_per_domain_per_day: number
          max_emails_per_mailbox_per_day: number
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          max_emails_per_domain_per_day?: number
          max_emails_per_mailbox_per_day?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          max_emails_per_domain_per_day?: number
          max_emails_per_mailbox_per_day?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_users: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["workspace_role"]
          updated_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["workspace_role"]
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_users_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          has_default_payment_method: boolean | null
          id: string
          name: string
          owner_id: string
          skipped_onboarding_steps: string[] | null
          status: string | null
          stripe_customer_id: string | null
          subscription_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          has_default_payment_method?: boolean | null
          id?: string
          name: string
          owner_id: string
          skipped_onboarding_steps?: string[] | null
          status?: string | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          has_default_payment_method?: boolean | null
          id?: string
          name?: string
          owner_id?: string
          skipped_onboarding_steps?: string[] | null
          status?: string | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_score_decay: {
        Args: { p_workspace_id?: string; p_contact_id?: string }
        Returns: number
      }
      check_and_reset_linkedin_usage: {
        Args: { account_id: string }
        Returns: undefined
      }
      check_score_conditions: {
        Args: { p_enrollment_id: string }
        Returns: boolean
      }
      check_score_thresholds: {
        Args: { p_workspace_id: string; p_contact_id: string }
        Returns: number
      }
      check_transition_conditions: {
        Args: {
          p_enrollment_id: string
          p_conditions: Json
          p_trigger_event: Database["public"]["Enums"]["workflow_trigger_event"]
        }
        Returns: boolean
      }
      check_trigger_conditions: {
        Args: {
          p_workspace_id: string
          p_contact_id: string
          p_conditions: Json
          p_context?: Json
        }
        Returns: boolean
      }
      exec_query: {
        Args: { query: string }
        Returns: undefined
      }
      extract_domain: {
        Args: { email_addr: string; company_domain?: string }
        Returns: string
      }
      get_campaign_account_quanity: {
        Args: {
          included_domain_list_id: string
          excluded_domain_list_id?: string
        }
        Returns: number
      }
      get_campaign_list_with_stats: {
        Args: { workspaceid: string }
        Returns: {
          campaign_id: string
          emails_sent: number
          video_emails_sent: number
          planned_emails: number
          opens: number
          open_rate: number
          replies: number
          reply_rate: number
          warm_replies: number
          warm_reply_rate: number
          link_clicks: number
          click_rate: number
          unsubscribes: number
          unsubscribe_rate: number
          bounces: number
          bounce_rate: number
          videos_clicked: number
          video_click_rate: number
          videos_watched: number
          video_watch_rate: number
          video_clicked_to_watched_rate: number
        }[]
      }
      get_email_counts_per_day_per_mailbox: {
        Args: { p_start_date: string }
        Returns: {
          _mailbox_id: string
          _email_date: string
          _sent_email_count: number
          _scheduled_email_count: number
          _total_email_count: number
        }[]
      }
      get_enhanced_campaign_stats: {
        Args: { workspaceid: string }
        Returns: {
          campaign_id: string
          emails_sent: number
          video_emails_sent: number
          planned_emails: number
          opens: number
          open_rate: number
          replies: number
          reply_rate: number
          warm_replies: number
          warm_reply_rate: number
          link_clicks: number
          click_rate: number
          unsubscribes: number
          unsubscribe_rate: number
          bounces: number
          bounce_rate: number
          videos_clicked: number
          video_click_rate: number
          videos_watched: number
          video_watch_rate: number
          video_clicked_to_watched_rate: number
          total_leads: number
          leads_yet_to_enrich: number
          leads_already_enriched: number
          risky_email_enrichments: number
          normal_email_enrichments: number
          leads_got_first_email: number
          leads_got_second_email: number
          leads_got_third_email: number
          leads_got_fourth_email: number
          leads_stopped_campaigns: number
          leads_skipped: number
          account_quantity: number
          total_accounts_reached: number
          accounts_with_1_email: number
          accounts_with_2_emails: number
          accounts_with_3_emails: number
          accounts_with_4_emails: number
        }[]
      }
      get_single_enhanced_campaign_stats: {
        Args: { workspaceid: string; campaignid: string }
        Returns: {
          campaign_id: string
          emails_sent: number
          video_emails_sent: number
          planned_emails: number
          opens: number
          open_rate: number
          replies: number
          reply_rate: number
          warm_replies: number
          warm_reply_rate: number
          link_clicks: number
          click_rate: number
          unsubscribes: number
          unsubscribe_rate: number
          bounces: number
          bounce_rate: number
          videos_clicked: number
          video_click_rate: number
          videos_watched: number
          video_watch_rate: number
          video_clicked_to_watched_rate: number
          total_leads: number
          leads_yet_to_enrich: number
          leads_already_enriched: number
          accounts_with_leads_already_enriched: number
          accounts_with_leads_in_progress: number
          accounts_with_leads_completed: number
          risky_email_enrichments: number
          normal_email_enrichments: number
          leads_got_first_email: number
          leads_got_second_email: number
          leads_got_third_email: number
          leads_got_fourth_email: number
          leads_stopped_campaigns: number
          accounts_with_completed_campaigns: number
          leads_skipped: number
          accounts_with_leads_skipped: number
          account_quantity: number
          total_accounts_discovered: number
          total_accounts_reached: number
          accounts_with_1_email: number
          accounts_with_2_emails: number
          accounts_with_3_emails: number
          accounts_with_4_emails: number
          accounts_stopped_at_1_email: number
          accounts_stopped_at_2_emails: number
          accounts_stopped_at_3_emails: number
          accounts_stopped_at_4_emails: number
          accounts_with_opens: number
          accounts_with_clicks: number
          accounts_with_replies: number
          accounts_with_warm_replies: number
          accounts_with_cold_replies: number
          accounts_with_bounces: number
          accounts_with_unsubscribes: number
          accounts_in_progress: number
          accounts_skipped: number
          accounts_not_started: number
          leads_discovered: number
          accounts_with_leads_discovered: number
        }[]
      }
      get_top_csv_job_titles: {
        Args: { p_workspace_id: string; p_list_id: string; p_limit?: number }
        Returns: {
          job_title: string
        }[]
      }
      get_top_hubspot_job_titles: {
        Args: { p_workspace_id: string; p_list_id: number; p_limit?: number }
        Returns: {
          job_title: string
        }[]
      }
      get_top_salesforce_job_titles: {
        Args: {
          p_workspace_id: string
          p_campaign_id: string
          p_limit?: number
        }
        Returns: {
          job_title: string
        }[]
      }
      launch_campaign_for_contact: {
        Args: { p_contact_id: string; p_campaign_id: string }
        Returns: boolean
      }
      process_lead_activity: {
        Args: {
          p_workspace_id: string
          p_contact_id: string
          p_activity_type: Database["public"]["Enums"]["lead_activity_type"]
          p_activity_data?: Json
          p_email_id?: string
          p_campaign_id?: string
          p_workflow_id?: string
          p_crm_lead_id?: string
        }
        Returns: {
          activity_id: string
          score_changes: Json
        }[]
      }
      process_meeting_action: {
        Args: { p_enrollment_id: string }
        Returns: boolean
      }
      process_workflow_actions: {
        Args: { p_limit?: number }
        Returns: {
          enrollment_id: string
          action_taken: string
          success: boolean
          error_message: string
        }[]
      }
      reset_all_linkedin_daily_usage: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sync_all_imports_to_crm: {
        Args: { p_workspace_id: string }
        Returns: {
          source: string
          accounts_synced: number
          leads_synced: number
        }[]
      }
      sync_campaign_contacts_to_crm: {
        Args: { p_workspace_id?: string; p_campaign_id?: string }
        Returns: {
          accounts_synced: number
          leads_synced: number
        }[]
      }
      sync_contacts_to_crm: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sync_hubspot_contacts_to_crm: {
        Args: { p_workspace_id?: string; p_list_id?: number }
        Returns: {
          accounts_synced: number
          leads_synced: number
        }[]
      }
      sync_imported_contacts_to_crm: {
        Args: { p_workspace_id?: string; p_list_id?: string }
        Returns: {
          accounts_synced: number
          leads_synced: number
        }[]
      }
      sync_imported_domains_to_crm: {
        Args: { p_workspace_id?: string; p_list_id?: string }
        Returns: {
          accounts_synced: number
          leads_synced: number
        }[]
      }
      sync_salesforce_contacts_to_crm: {
        Args: { p_workspace_id?: string; p_campaign_id?: string }
        Returns: {
          accounts_synced: number
          leads_synced: number
        }[]
      }
      update_crm_from_workflow: {
        Args: { p_enrollment_id: string }
        Returns: boolean
      }
    }
    Enums: {
      campaign_recipient_timezone_setting: "Automatic" | "Fallback"
      campaign_status:
        | "Draft"
        | "Planning"
        | "Running"
        | "Paused"
        | "Completed"
        | "Waiting for mailboxes"
      campaign_type:
        | "One click"
        | "Existing leads"
        | "Demo"
        | "Event"
        | "LinkedIn"
        | "ABM"
        | "Product"
        | "LinkedIn Basic Search"
        | "LinkedIn Sales Navigator"
        | "LinkedIn CSV Upload"
        | "Trigger-Based"
        | "LinkedIn Post Engagement"
        | "LINKEDIN_INTENT_SEARCH"
      company_sizes:
        | "1-10"
        | "11-50"
        | "51-100"
        | "101-500"
        | "501-1000"
        | "1001-5000"
        | "5000+"
      contact_do_not_send_reason:
        | "Bounce"
        | "Global unsubscribe"
        | "Invalid email"
        | "Has ESG"
      contact_email_status:
        | "verified"
        | "guessed"
        | "unavailable"
        | "bounced"
        | "pending_manual_fulfillment"
        | "extrapolated"
      contact_list_import_status: "PENDING" | "FAILED" | "SUCCESS"
      contact_next_action:
        | "send_email_1"
        | "send_email_2"
        | "send_email_3"
        | "send_email_4"
        | "completed"
        | "enrich_contact"
        | "not_fit"
        | "error"
        | "unable_to_enrich"
      credit_type:
        | "bundle_credits"
        | "account_fit_analysis"
        | "account_search_credits"
        | "video_credits"
        | "email_warmup_credits"
        | "lead_enrichment_credits"
        | "customer_fit_credits"
        | "lead_search_credits"
        | "one_time_setup_credits"
        | "campaign_credits"
        | "email_credits"
        | "workspace_credits"
        | "seat_credits"
        | "linkedin_credits"
        | "uploaded_contacts_per_month"
        | "reachpilot_leads_per_month"
        | "reachpilot_emails_per_month"
        | "ab_tests"
        | "ai_research_credits"
        | "linkedin_campaigns"
        | "linkedin_seats"
        | "linkedin_connects_per_day"
        | "linkedin_messages_per_day"
        | "linkedin_interacts_per_day"
        | "linkedin_follows_per_day"
        | "linkedin_leadsearch_per_day"
        | "linkedin_lead_credits"
        | "visitor_reveal_credits"
      cta_link_preference:
        | "add_cta_link"
        | "exclude_first_email"
        | "do_not_add_cta_link"
      custom_domain_status: "pending" | "active" | "failed" | "verified"
      custom_field_type:
        | "text"
        | "textarea"
        | "number"
        | "decimal"
        | "date"
        | "datetime"
        | "boolean"
        | "select"
        | "multi_select"
        | "email"
        | "phone"
        | "url"
        | "formula"
        | "lookup"
        | "currency"
      email_activity_event:
        | "Open"
        | "LinkClick"
        | "Unsubscribe"
        | "Reply"
        | "Schedule"
        | "Bounced"
        | "Send"
        | "Error"
        | "VideoClick"
        | "VideoWatch"
      email_proxy_status: "Pending" | "Active" | "Failed" | "Creating"
      email_psychology:
        | "Curiosity"
        | "Urgency"
        | "Scarcity"
        | "Social proof"
        | "Reciprocity"
        | "Authority"
        | "Liking"
        | "Consistency"
      email_sentiment:
        | "Sent"
        | "Replied"
        | "Out of office"
        | "Unsubscribed"
        | "Scheduled"
        | "Positive"
        | "Negative"
        | "Bounced"
        | "Video clicked"
        | "Video watched"
        | "Neutral"
        | "Failed"
      email_status:
        | "Scheduled"
        | "Sent"
        | "Failed"
        | "Bounced"
        | "Received"
        | "Cancelled"
        | "Preview"
      email_test_status: "PENDING" | "SENT" | "FAILED"
      feedback_level: "Workspace" | "Campaign" | "Buyer persona"
      generic_status: "Ready" | "Success" | "Error" | "Loading"
      intent_email_status: "FOUND" | "NOT_FOUND" | "ERROR"
      intent_lead_status:
        | "FOUND"
        | "QUALIFIED"
        | "APPROVED"
        | "ENRICHED"
        | "ENGAGED"
      intent_post_status:
        | "NEW"
        | "REJECTED_RULE"
        | "CLASSIFIED"
        | "QUALIFIED"
        | "REJECTED_LLM"
      linkedin_action_status:
        | "SUCCESS"
        | "FAILED"
        | "SKIPPED"
        | "DRY_RUN"
        | "BLOCKED_SAFETY"
      linkedin_action_type:
        | "SEARCH"
        | "PROFILE_VIEW"
        | "COMMENT"
        | "LIKE"
        | "CONNECT"
        | "MESSAGE"
      lead_activity_type:
        | "email_sent"
        | "email_opened"
        | "email_clicked"
        | "email_replied"
        | "email_bounced"
        | "video_clicked"
        | "video_watched"
        | "meeting_booked"
        | "meeting_attended"
        | "meeting_no_show"
        | "form_submitted"
        | "page_visited"
        | "document_downloaded"
        | "crm_status_changed"
        | "qualification_updated"
        | "demo_requested"
      lead_score_type: "engagement" | "intent" | "fit" | "activity" | "negative"
      linkedin_account_type: "basic" | "sales_navigator"
      list_type: "CONTACT" | "DOMAIN" | "LINKEDIN" | "VISITOR"
      mailbox_provider:
        | "gmail"
        | "gmail_api"
        | "outlook_api"
        | "custom"
        | "outlook"
      mailbox_status: "Connected" | "Disconnected"
      placeholder_type: "system" | "research-mention"
      prompt_type_status: "default" | "custom"
      response_mode_enum:
        | "dont_respond"
        | "pattern_match"
        | "manual_response"
        | "ai_research"
      response_type_enum:
        | "out_of_office"
        | "bounce"
        | "negative_not_interested"
        | "negative_nasty_unsubscribe"
        | "unsubscribe"
        | "neutral_wrong_person"
        | "neutral_come_back_later"
        | "positive_interested"
        | "positive_with_question"
        | "positive_wants_cta"
        | "neutral_with_question"
        | "other"
        | "question_not_matched"
      status_enum:
        | "active"
        | "cancelled"
        | "paused"
        | "expired"
        | "upgrade"
        | "downgrade"
      subscription_credit_source: "Plan" | "Addon"
      third_party_service: "Apollo" | "Perplexity"
      third_party_service_endpoint:
        | "search_people"
        | "search_organizations"
        | "enrich_people"
        | "lead_fit_search"
        | "account_fit_search"
      unsubscribe_type: "NO_DICE" | "LINK" | "SIGNATURE"
      video_job_status:
        | "SUCCESS"
        | "PROCESSING"
        | "ERROR"
        | "CANCELED"
        | "PARTIAL_SUCCESS"
      weekday: "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat"
      workflow_condition_operator:
        | "equals"
        | "not_equals"
        | "greater_than"
        | "less_than"
        | "contains"
        | "not_contains"
        | "in"
        | "not_in"
        | "exists"
        | "not_exists"
      workflow_stage_type:
        | "wait"
        | "campaign"
        | "score_check"
        | "crm_action"
        | "meeting_action"
        | "split_test"
      workflow_trigger_event:
        | "campaign_completed"
        | "email_opened"
        | "email_clicked"
        | "email_replied"
        | "email_bounced"
        | "email_unsubscribed"
        | "meeting_booked"
        | "meeting_completed"
        | "crm_field_changed"
        | "lead_score_threshold"
        | "time_elapsed"
        | "manual_trigger"
        | "visitor_list_added"
      workspace_role: "Owner" | "Manager" | "Viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      campaign_recipient_timezone_setting: ["Automatic", "Fallback"],
      campaign_status: [
        "Draft",
        "Planning",
        "Running",
        "Paused",
        "Completed",
        "Waiting for mailboxes",
      ],
      campaign_type: [
        "One click",
        "Existing leads",
        "Demo",
        "Event",
        "LinkedIn",
        "ABM",
        "Product",
        "LinkedIn Basic Search",
        "LinkedIn Sales Navigator",
        "LinkedIn CSV Upload",
        "Trigger-Based",
        "LinkedIn Post Engagement",
        "LINKEDIN_INTENT_SEARCH",
      ],
      company_sizes: [
        "1-10",
        "11-50",
        "51-100",
        "101-500",
        "501-1000",
        "1001-5000",
        "5000+",
      ],
      contact_do_not_send_reason: [
        "Bounce",
        "Global unsubscribe",
        "Invalid email",
        "Has ESG",
      ],
      contact_email_status: [
        "verified",
        "guessed",
        "unavailable",
        "bounced",
        "pending_manual_fulfillment",
        "extrapolated",
      ],
      contact_list_import_status: ["PENDING", "FAILED", "SUCCESS"],
      contact_next_action: [
        "send_email_1",
        "send_email_2",
        "send_email_3",
        "send_email_4",
        "completed",
        "enrich_contact",
        "not_fit",
        "error",
        "unable_to_enrich",
      ],
      credit_type: [
        "bundle_credits",
        "account_fit_analysis",
        "account_search_credits",
        "video_credits",
        "email_warmup_credits",
        "lead_enrichment_credits",
        "customer_fit_credits",
        "lead_search_credits",
        "one_time_setup_credits",
        "campaign_credits",
        "email_credits",
        "workspace_credits",
        "seat_credits",
        "linkedin_credits",
        "uploaded_contacts_per_month",
        "reachpilot_leads_per_month",
        "reachpilot_emails_per_month",
        "ab_tests",
        "ai_research_credits",
        "linkedin_campaigns",
        "linkedin_seats",
        "linkedin_connects_per_day",
        "linkedin_messages_per_day",
        "linkedin_interacts_per_day",
        "linkedin_follows_per_day",
        "linkedin_leadsearch_per_day",
        "linkedin_lead_credits",
        "visitor_reveal_credits",
      ],
      cta_link_preference: [
        "add_cta_link",
        "exclude_first_email",
        "do_not_add_cta_link",
      ],
      custom_domain_status: ["pending", "active", "failed", "verified"],
      custom_field_type: [
        "text",
        "textarea",
        "number",
        "decimal",
        "date",
        "datetime",
        "boolean",
        "select",
        "multi_select",
        "email",
        "phone",
        "url",
        "formula",
        "lookup",
        "currency",
      ],
      email_activity_event: [
        "Open",
        "LinkClick",
        "Unsubscribe",
        "Reply",
        "Schedule",
        "Bounced",
        "Send",
        "Error",
        "VideoClick",
        "VideoWatch",
      ],
      email_proxy_status: ["Pending", "Active", "Failed", "Creating"],
      email_psychology: [
        "Curiosity",
        "Urgency",
        "Scarcity",
        "Social proof",
        "Reciprocity",
        "Authority",
        "Liking",
        "Consistency",
      ],
      email_sentiment: [
        "Sent",
        "Replied",
        "Out of office",
        "Unsubscribed",
        "Scheduled",
        "Positive",
        "Negative",
        "Bounced",
        "Video clicked",
        "Video watched",
        "Neutral",
        "Failed",
      ],
      email_status: [
        "Scheduled",
        "Sent",
        "Failed",
        "Bounced",
        "Received",
        "Cancelled",
        "Preview",
      ],
      email_test_status: ["PENDING", "SENT", "FAILED"],
      feedback_level: ["Workspace", "Campaign", "Buyer persona"],
      generic_status: ["Ready", "Success", "Error", "Loading"],
      intent_email_status: ["FOUND", "NOT_FOUND", "ERROR"],
      intent_lead_status: [
        "FOUND",
        "QUALIFIED",
        "APPROVED",
        "ENRICHED",
        "ENGAGED",
      ],
      intent_post_status: [
        "NEW",
        "REJECTED_RULE",
        "CLASSIFIED",
        "QUALIFIED",
        "REJECTED_LLM",
      ],
      linkedin_action_status: [
        "SUCCESS",
        "FAILED",
        "SKIPPED",
        "DRY_RUN",
        "BLOCKED_SAFETY",
      ],
      linkedin_action_type: [
        "SEARCH",
        "PROFILE_VIEW",
        "COMMENT",
        "LIKE",
        "CONNECT",
        "MESSAGE",
      ],
      lead_activity_type: [
        "email_sent",
        "email_opened",
        "email_clicked",
        "email_replied",
        "email_bounced",
        "video_clicked",
        "video_watched",
        "meeting_booked",
        "meeting_attended",
        "meeting_no_show",
        "form_submitted",
        "page_visited",
        "document_downloaded",
        "crm_status_changed",
        "qualification_updated",
        "demo_requested",
      ],
      lead_score_type: ["engagement", "intent", "fit", "activity", "negative"],
      linkedin_account_type: ["basic", "sales_navigator"],
      list_type: ["CONTACT", "DOMAIN", "LINKEDIN", "VISITOR"],
      mailbox_provider: [
        "gmail",
        "gmail_api",
        "outlook_api",
        "custom",
        "outlook",
      ],
      mailbox_status: ["Connected", "Disconnected"],
      placeholder_type: ["system", "research-mention"],
      prompt_type_status: ["default", "custom"],
      response_mode_enum: [
        "dont_respond",
        "pattern_match",
        "manual_response",
        "ai_research",
      ],
      response_type_enum: [
        "out_of_office",
        "bounce",
        "negative_not_interested",
        "negative_nasty_unsubscribe",
        "unsubscribe",
        "neutral_wrong_person",
        "neutral_come_back_later",
        "positive_interested",
        "positive_with_question",
        "positive_wants_cta",
        "neutral_with_question",
        "other",
        "question_not_matched",
      ],
      status_enum: [
        "active",
        "cancelled",
        "paused",
        "expired",
        "upgrade",
        "downgrade",
      ],
      subscription_credit_source: ["Plan", "Addon"],
      third_party_service: ["Apollo", "Perplexity"],
      third_party_service_endpoint: [
        "search_people",
        "search_organizations",
        "enrich_people",
        "lead_fit_search",
        "account_fit_search",
      ],
      unsubscribe_type: ["NO_DICE", "LINK", "SIGNATURE"],
      video_job_status: [
        "SUCCESS",
        "PROCESSING",
        "ERROR",
        "CANCELED",
        "PARTIAL_SUCCESS",
      ],
      weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      workflow_condition_operator: [
        "equals",
        "not_equals",
        "greater_than",
        "less_than",
        "contains",
        "not_contains",
        "in",
        "not_in",
        "exists",
        "not_exists",
      ],
      workflow_stage_type: [
        "wait",
        "campaign",
        "score_check",
        "crm_action",
        "meeting_action",
        "split_test",
      ],
      workflow_trigger_event: [
        "campaign_completed",
        "email_opened",
        "email_clicked",
        "email_replied",
        "email_bounced",
        "email_unsubscribed",
        "meeting_booked",
        "meeting_completed",
        "crm_field_changed",
        "lead_score_threshold",
        "time_elapsed",
        "manual_trigger",
        "visitor_list_added",
      ],
      workspace_role: ["Owner", "Manager", "Viewer"],
    },
  },
} as const
