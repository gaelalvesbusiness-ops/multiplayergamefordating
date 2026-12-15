// Generated from the database by the Supabase CLI. Don't edit by hand; see README.md.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      age_verifications: {
        Row: {
          assurance: string
          checked_at: string
          created_at: string
          id: string
          method: string
          outcome: string
          provider: string
          provider_reference: string
          user_id: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          assurance?: string
          checked_at?: string
          created_at?: string
          id?: string
          method: string
          outcome: string
          provider: string
          provider_reference: string
          user_id: string
          valid_until?: string | null
        }
        Update: {
          assurance?: string
          checked_at?: string
          created_at?: string
          id?: string
          method?: string
          outcome?: string
          provider?: string
          provider_reference?: string
          user_id?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'age_verifications_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      ai_conversations: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          last_message_at: string
          message_count: number
          player_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          last_message_at?: string
          message_count?: number
          player_id: string
          status?: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          last_message_at?: string
          message_count?: number
          player_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ai_conversations_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      ai_message_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          message_id: string | null
          reason: string
          reply_text: string
          reporter_id: string
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          message_id?: string | null
          reason: string
          reply_text: string
          reporter_id: string
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          message_id?: string | null
          reason?: string
          reply_text?: string
          reporter_id?: string
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ai_message_reports_message_id_fkey'
            columns: ['message_id']
            isOneToOne: false
            referencedRelation: 'ai_messages'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ai_message_reports_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      ai_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          is_mock: boolean
          language: string
          request_id: string
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          is_mock?: boolean
          language: string
          request_id: string
          role: string
          status: string
          updated_at?: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_mock?: boolean
          language?: string
          request_id?: string
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ai_messages_conversation_id_fkey'
            columns: ['conversation_id']
            isOneToOne: false
            referencedRelation: 'ai_conversations'
            referencedColumns: ['id']
          },
        ]
      }
      discovery_actions: {
        Row: {
          action: string
          created_at: string
          id: string
          player_id: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          player_id: string
          target_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          player_id?: string
          target_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'discovery_actions_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'discovery_actions_target_id_fkey'
            columns: ['target_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      discovery_preferences: {
        Row: {
          country_code: string | null
          id: string
          language: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          id: string
          language?: string | null
          updated_at?: string
        }
        Update: {
          country_code?: string | null
          id?: string
          language?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'discovery_preferences_id_fkey'
            columns: ['id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      experience_themes: {
        Row: {
          activities: string[]
          content_rating: string
          created_at: string
          id: string
          is_active: boolean
          labels: NonNullable<Json>
          message_categories: string[]
          sort_order: number
          style: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activities: string[]
          content_rating?: string
          created_at?: string
          id: string
          is_active?: boolean
          labels: NonNullable<Json>
          message_categories: string[]
          sort_order: number
          style: string
          updated_at?: string
        }
        Update: {
          activities?: string[]
          content_rating?: string
          created_at?: string
          id?: string
          is_active?: boolean
          labels?: NonNullable<Json>
          message_categories?: string[]
          sort_order?: number
          style?: string
          updated_at?: string
        }
        Relationships: []
      }
      game_cards: {
        Row: {
          body: string
          category: string
          id: string
          is_active: boolean
          translations: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          id: string
          is_active?: boolean
          translations?: NonNullable<Json>
        }
        Update: {
          body?: string
          category?: string
          id?: string
          is_active?: boolean
          translations?: NonNullable<Json>
        }
        Relationships: []
      }
      game_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          cancelled_at: string | null
          created_at: string
          declined_at: string | null
          expires_at: string
          id: string
          invitation_token_hash: string
          inviter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancelled_at?: string | null
          created_at?: string
          declined_at?: string | null
          expires_at?: string
          id?: string
          invitation_token_hash: string
          inviter_id: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          cancelled_at?: string | null
          created_at?: string
          declined_at?: string | null
          expires_at?: string
          id?: string
          invitation_token_hash?: string
          inviter_id?: string
          status?: string
        }
        Relationships: []
      }
      game_rooms: {
        Row: {
          closed_at: string | null
          created_at: string
          game: string
          id: string
          interaction_id: string | null
          invitation_id: string | null
          player_one_id: string
          player_two_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          game?: string
          id?: string
          interaction_id?: string | null
          invitation_id?: string | null
          player_one_id: string
          player_two_id: string
          status?: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          game?: string
          id?: string
          interaction_id?: string | null
          invitation_id?: string | null
          player_one_id?: string
          player_two_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'game_rooms_interaction_id_fkey'
            columns: ['interaction_id']
            isOneToOne: true
            referencedRelation: 'interactions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'game_rooms_invitation_id_fkey'
            columns: ['invitation_id']
            isOneToOne: true
            referencedRelation: 'game_invitations'
            referencedColumns: ['id']
          },
        ]
      }
      game_sessions: {
        Row: {
          completed_turns: number
          created_at: string
          current_card_id: string | null
          current_player_id: string | null
          deck_size: number | null
          drawn_card_ids: string[]
          finished_at: string | null
          id: string
          player_one_id: string
          player_one_ready: boolean
          player_two_id: string
          player_two_ready: boolean
          room_id: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_turns?: number
          created_at?: string
          current_card_id?: string | null
          current_player_id?: string | null
          deck_size?: number | null
          drawn_card_ids?: string[]
          finished_at?: string | null
          id?: string
          player_one_id: string
          player_one_ready?: boolean
          player_two_id: string
          player_two_ready?: boolean
          room_id: string
          started_at?: string | null
          status?: string
        }
        Update: {
          completed_turns?: number
          created_at?: string
          current_card_id?: string | null
          current_player_id?: string | null
          deck_size?: number | null
          drawn_card_ids?: string[]
          finished_at?: string | null
          id?: string
          player_one_id?: string
          player_one_ready?: boolean
          player_two_id?: string
          player_two_ready?: boolean
          room_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'game_sessions_current_card_id_fkey'
            columns: ['current_card_id']
            isOneToOne: false
            referencedRelation: 'game_cards'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'game_sessions_room_fkey'
            columns: ['room_id', 'player_one_id', 'player_two_id']
            isOneToOne: false
            referencedRelation: 'game_rooms'
            referencedColumns: ['id', 'player_one_id', 'player_two_id']
          },
        ]
      }
      interaction_messages: {
        Row: {
          client_id: string
          created_at: string
          id: string
          interaction_id: string
          message_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          interaction_id: string
          message_id: string
          sender_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          interaction_id?: string
          message_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'interaction_messages_interaction_id_fkey'
            columns: ['interaction_id']
            isOneToOne: false
            referencedRelation: 'interactions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interaction_messages_message_id_fkey'
            columns: ['message_id']
            isOneToOne: false
            referencedRelation: 'predefined_messages'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interaction_messages_sender_id_fkey'
            columns: ['sender_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      interactions: {
        Row: {
          accepted_at: string | null
          closed_at: string | null
          closed_by: string | null
          closed_reason: string | null
          created_at: string
          expires_at: string
          id: string
          kind: string
          match_id: string
          recipient_id: string
          recipient_read_at: string | null
          requester_id: string
          requester_read_at: string | null
          status: string
          theme_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closed_reason?: string | null
          created_at?: string
          expires_at: string
          id?: string
          kind: string
          match_id: string
          recipient_id: string
          recipient_read_at?: string | null
          requester_id: string
          requester_read_at?: string | null
          status?: string
          theme_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closed_reason?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          kind?: string
          match_id?: string
          recipient_id?: string
          recipient_read_at?: string | null
          requester_id?: string
          requester_read_at?: string | null
          status?: string
          theme_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'interactions_closed_by_fkey'
            columns: ['closed_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interactions_match_id_fkey'
            columns: ['match_id']
            isOneToOne: false
            referencedRelation: 'matches'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interactions_recipient_id_fkey'
            columns: ['recipient_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interactions_requester_id_fkey'
            columns: ['requester_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'interactions_theme_id_fkey'
            columns: ['theme_id']
            isOneToOne: false
            referencedRelation: 'experience_themes'
            referencedColumns: ['id']
          },
        ]
      }
      matches: {
        Row: {
          created_at: string
          end_reason: string | null
          ended_at: string | null
          ended_by: string | null
          id: string
          player_one_id: string
          player_one_seen_at: string | null
          player_two_id: string
          player_two_seen_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          player_one_id: string
          player_one_seen_at?: string | null
          player_two_id: string
          player_two_seen_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          ended_by?: string | null
          id?: string
          player_one_id?: string
          player_one_seen_at?: string | null
          player_two_id?: string
          player_two_seen_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'matches_ended_by_fkey'
            columns: ['ended_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'matches_player_one_id_fkey'
            columns: ['player_one_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'matches_player_two_id_fkey'
            columns: ['player_two_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      moderation_actions: {
        Row: {
          action: string
          created_at: string
          created_by: string
          ends_at: string | null
          id: string
          lifted_at: string | null
          reason: string
          report_id: string | null
          starts_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          created_by: string
          ends_at?: string | null
          id?: string
          lifted_at?: string | null
          reason: string
          report_id?: string | null
          starts_at?: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          created_by?: string
          ends_at?: string | null
          id?: string
          lifted_at?: string | null
          reason?: string
          report_id?: string | null
          starts_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'moderation_actions_report_fkey'
            columns: ['report_id']
            isOneToOne: false
            referencedRelation: 'player_reports'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'moderation_actions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      player_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'player_blocks_blocked_id_fkey'
            columns: ['blocked_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'player_blocks_blocker_id_fkey'
            columns: ['blocker_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      player_reports: {
        Row: {
          context: string
          created_at: string
          details: string | null
          id: string
          interaction_id: string | null
          moderator_note: string | null
          reason: string
          reported_id: string | null
          reporter_id: string | null
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          context?: string
          created_at?: string
          details?: string | null
          id?: string
          interaction_id?: string | null
          moderator_note?: string | null
          reason: string
          reported_id?: string | null
          reporter_id?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          context?: string
          created_at?: string
          details?: string | null
          id?: string
          interaction_id?: string | null
          moderator_note?: string | null
          reason?: string
          reported_id?: string | null
          reporter_id?: string | null
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'player_reports_interaction_id_fkey'
            columns: ['interaction_id']
            isOneToOne: false
            referencedRelation: 'interactions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'player_reports_reported_id_fkey'
            columns: ['reported_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'player_reports_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      predefined_messages: {
        Row: {
          category: string
          content_rating: string
          created_at: string
          id: string
          interaction_kind: string
          is_active: boolean
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category: string
          content_rating?: string
          created_at?: string
          id: string
          interaction_kind: string
          is_active?: boolean
          sort_order: number
        }
        Update: {
          category?: string
          content_rating?: string
          created_at?: string
          id?: string
          interaction_kind?: string
          is_active?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: string | null
          created_at: string
          id: string
          preferred_language: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_id?: string | null
          created_at?: string
          id: string
          preferred_language?: string | null
          username?: string | null
        }
        Update: {
          avatar_id?: string | null
          created_at?: string
          id?: string
          preferred_language?: string | null
          username?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          availability_status: string
          country_code: string | null
          discoverable: boolean
          id: string
          languages: string[]
          last_active_at: string | null
          show_country: boolean
          show_online: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          availability_status?: string
          country_code?: string | null
          discoverable?: boolean
          id: string
          languages?: string[]
          last_active_at?: string | null
          show_country?: boolean
          show_online?: boolean
          updated_at?: string
        }
        Update: {
          availability_status?: string
          country_code?: string | null
          discoverable?: boolean
          id?: string
          languages?: string[]
          last_active_at?: string | null
          show_country?: boolean
          show_online?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'public_profiles_id_fkey'
            columns: ['id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      tic_tac_toe_games: {
        Row: {
          board: string
          created_at: string
          ended_by: string | null
          finished_at: string | null
          id: string
          move_count: number
          o_joined: boolean
          o_wants_rematch: boolean
          player_o_id: string
          player_x_id: string
          room_id: string
          round: number
          started_at: string | null
          status: string
          updated_at: string
          winner_id: string | null
          winning_line: number[] | null
          x_joined: boolean
          x_wants_rematch: boolean
        }
        ComputedFields: never
        Insert: {
          board?: string
          created_at?: string
          ended_by?: string | null
          finished_at?: string | null
          id?: string
          move_count?: number
          o_joined?: boolean
          o_wants_rematch?: boolean
          player_o_id: string
          player_x_id: string
          room_id: string
          round?: number
          started_at?: string | null
          status?: string
          updated_at?: string
          winner_id?: string | null
          winning_line?: number[] | null
          x_joined?: boolean
          x_wants_rematch?: boolean
        }
        Update: {
          board?: string
          created_at?: string
          ended_by?: string | null
          finished_at?: string | null
          id?: string
          move_count?: number
          o_joined?: boolean
          o_wants_rematch?: boolean
          player_o_id?: string
          player_x_id?: string
          room_id?: string
          round?: number
          started_at?: string | null
          status?: string
          updated_at?: string
          winner_id?: string | null
          winning_line?: number[] | null
          x_joined?: boolean
          x_wants_rematch?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'tic_tac_toe_games_player_o_id_fkey'
            columns: ['player_o_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tic_tac_toe_games_player_x_id_fkey'
            columns: ['player_x_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tic_tac_toe_games_room_id_fkey'
            columns: ['room_id']
            isOneToOne: false
            referencedRelation: 'game_rooms'
            referencedColumns: ['id']
          },
        ]
      }
      tic_tac_toe_moves: {
        Row: {
          created_at: string
          game_id: string
          id: string
          move_number: number
          player_id: string
          square: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: string
          move_number: number
          player_id: string
          square: number
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: string
          move_number?: number
          player_id?: string
          square?: number
        }
        Relationships: [
          {
            foreignKeyName: 'tic_tac_toe_moves_game_id_fkey'
            columns: ['game_id']
            isOneToOne: false
            referencedRelation: 'tic_tac_toe_games'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tic_tac_toe_moves_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_experience: {
        Args: {
          consent_version: string
          interaction_id: string
          language: string
        }
        Returns: {
          status: string
        }[]
      }
      accept_interaction: {
        Args: { interaction_id: string }
        Returns: {
          room_id: string
          status: string
        }[]
      }
      accept_invitation: { Args: { invitation_token: string }; Returns: string }
      ai_begin_turn: {
        Args: {
          body: string
          conversation_id: string
          language: string
          model: string
          player_id: string
          provider: string
          request_id: string
          reserve_microusd: number
        }
        Returns: Json
      }
      ai_fail_turn: {
        Args: {
          attempt: number
          cost_microusd: number
          reason: string
          request_id: string
        }
        Returns: Json
      }
      ai_finish_turn: {
        Args: {
          attempt: number
          cost_microusd: number
          input_tokens: number
          output_tokens: number
          reply: string
          request_id: string
          withheld: boolean
        }
        Returns: Json
      }
      ai_record_blocked: {
        Args: { player_id: string; reason: string; request_id: string }
        Returns: undefined
      }
      block_player: { Args: { target: string }; Returns: undefined }
      cancel_interaction: {
        Args: { interaction_id: string }
        Returns: undefined
      }
      cancel_invitation: { Args: { invitation_id: string }; Returns: undefined }
      check_invitation: {
        Args: { invitation_token: string }
        Returns: {
          expires_at: string
          is_own: boolean
          room_id: string
          status: string
        }[]
      }
      close_room: { Args: { room_id: string }; Returns: undefined }
      complete_turn: {
        Args: { session_id: string; turn: number }
        Returns: undefined
      }
      create_invitation: {
        Args: Record<PropertyKey, never>
        Returns: {
          expires_at: string
          id: string
          token: string
        }[]
      }
      decline_interaction: {
        Args: { interaction_id: string }
        Returns: undefined
      }
      decline_invitation: {
        Args: { invitation_token: string }
        Returns: undefined
      }
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined }
      delete_ai_conversation: {
        Args: { conversation_id: string }
        Returns: undefined
      }
      delete_ai_history: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      draw_card: {
        Args: { session_id: string; turn: number }
        Returns: undefined
      }
      end_ai_conversation: {
        Args: { conversation_id: string }
        Returns: undefined
      }
      end_interaction: { Args: { interaction_id: string }; Returns: undefined }
      finish_game: { Args: { session_id: string }; Returns: undefined }
      get_ai_companion_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          available: boolean
          consent: string
          consent_version: string
          conversation_id: string
          daily_limit: number
          max_message_length: number
          minute_limit: number
          provider: string
          used_today: number
        }[]
      }
      get_ai_conversations: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          last_message_at: string
          message_count: number
          preview: string
          status: string
        }[]
      }
      get_ai_messages: {
        Args: { before?: string; conversation_id: string; page_size?: number }
        Returns: {
          body: string
          created_at: string
          id: string
          is_mock: boolean
          language: string
          request_id: string
          role: string
          status: string
        }[]
      }
      get_area_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          agreement: string
          consent_version: string
          guidelines_version: string
          open_to_invitations: boolean
          status: string
          themes: string[]
          verified_until: string
        }[]
      }
      get_blocked_players: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_id: string
          blocked_at: string
          player_id: string
          username: string
        }[]
      }
      get_discovery_candidates: {
        Args: { exclude_ids?: string[]; page_size?: number }
        Returns: {
          availability: string
          avatar_id: string
          country_code: string
          id: string
          languages: string[]
          online: boolean
          shares_language: boolean
          username: string
        }[]
      }
      get_discovery_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          discoverable: boolean
          filter_country: string
          filter_language: string
          languages: string[]
          show_online: boolean
          status: string
        }[]
      }
      get_experience_messages: {
        Args: {
          after_id?: string
          before_id?: string
          interaction_id: string
          page_size?: number
        }
        Returns: {
          created_at: string
          id: string
          is_mine: boolean
          message_id: string
        }[]
      }
      get_experience_options: {
        Args: { match_id: string }
        Returns: {
          theme_id: string
        }[]
      }
      get_experience_themes: {
        Args: Record<PropertyKey, never>
        Returns: {
          activities: string[]
          is_active: boolean
          labels: Json
          message_categories: string[]
          style: string
          theme_id: string
        }[]
      }
      get_feature_availability: {
        Args: Record<PropertyKey, never>
        Returns: {
          available: boolean
          feature: string
        }[]
      }
      get_friend: {
        Args: { room_id: string }
        Returns: {
          avatar_id: string
          username: string
        }[]
      }
      get_interaction_messages: {
        Args: {
          after_id?: string
          before_id?: string
          kind: string
          match_id: string
          page_size?: number
        }
        Returns: {
          created_at: string
          id: string
          interaction_id: string
          is_mine: boolean
          message_id: string
        }[]
      }
      get_match_game_history: {
        Args: { match_id: string }
        Returns: {
          finished_at: string
          game: string
          result: string
          room_id: string
          round: number
          started_at: string
        }[]
      }
      get_my_experiences: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          closed_at: string
          closed_by_me: boolean
          closed_by_partner: boolean
          created_at: string
          expires_at: string
          interaction_id: string
          is_mine: boolean
          last_message_at: string
          match_id: string
          status: string
          theme_id: string
          unread_count: number
        }[]
      }
      get_my_interactions: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          closed_at: string
          closed_by_me: boolean
          created_at: string
          expires_at: string
          interaction_id: string
          is_mine: boolean
          kind: string
          last_message_at: string
          match_id: string
          room_id: string
          status: string
          unread_count: number
        }[]
      }
      get_my_matches: {
        Args: Record<PropertyKey, never>
        Returns: {
          availability: string
          avatar_id: string
          country_code: string
          created_at: string
          is_new: boolean
          match_id: string
          online: boolean
          player_id: string
          username: string
        }[]
      }
      get_my_reports: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          reason: string
          report_id: string
          status: string
          username: string
        }[]
      }
      get_random_candidate: {
        Args: Record<PropertyKey, never>
        Returns: {
          availability: string
          avatar_id: string
          country_code: string
          id: string
          languages: string[]
          online: boolean
          shares_language: boolean
          username: string
        }[]
      }
      give_ai_consent: {
        Args: { language: string; notice_version: string; provider: string }
        Returns: undefined
      }
      give_area_agreement: {
        Args: { guidelines_version: string; language: string }
        Returns: undefined
      }
      join_tic_tac_toe: { Args: { game_id: string }; Returns: undefined }
      like_player: {
        Args: { target: string }
        Returns: {
          match_id: string
          outcome: string
        }[]
      }
      mark_experience_read: {
        Args: { interaction_id: string }
        Returns: undefined
      }
      mark_interactions_read: {
        Args: { kind: string; match_id: string }
        Returns: undefined
      }
      mark_match_seen: { Args: { match_id: string }; Returns: undefined }
      play_tic_tac_toe: {
        Args: { game_id: string; move_number: number; square: number }
        Returns: undefined
      }
      remove_match: { Args: { match_id: string }; Returns: undefined }
      report_ai_message: {
        Args: { details?: string; message_id: string; reason: string }
        Returns: undefined
      }
      report_player: {
        Args: {
          context?: string
          details?: string
          reason: string
          target: string
        }
        Returns: undefined
      }
      request_experience: {
        Args: {
          consent_version: string
          language: string
          match_id: string
          theme: string
        }
        Returns: {
          interaction_id: string
          is_mine: boolean
          status: string
          theme_id: string
        }[]
      }
      request_interaction: {
        Args: { kind: string; match_id: string }
        Returns: {
          interaction_id: string
          room_id: string
          status: string
        }[]
      }
      request_tic_tac_toe_rematch: {
        Args: { game_id: string; wanted?: boolean }
        Returns: undefined
      }
      restart_game: { Args: { session_id: string }; Returns: undefined }
      send_experience_message: {
        Args: { client_id: string; interaction_id: string; message_id: string }
        Returns: {
          created_at: string
          id: string
        }[]
      }
      send_interaction_message: {
        Args: { client_id: string; interaction_id: string; message_id: string }
        Returns: {
          created_at: string
          id: string
        }[]
      }
      set_experience_preferences: {
        Args: { open_to_invitations: boolean; themes: string[] }
        Returns: undefined
      }
      set_ready: {
        Args: { ready: boolean; room_id: string }
        Returns: undefined
      }
      skip_player: { Args: { target: string }; Returns: undefined }
      unblock_player: { Args: { target: string }; Returns: undefined }
      update_discovery_settings: {
        Args: { changes: Json }
        Returns: {
          discoverable: boolean
          filter_country: string
          filter_language: string
          languages: string[]
          show_online: boolean
          status: string
        }[]
      }
      update_public_profile: {
        Args: { changes: Json }
        Returns: {
          availability_status: string
          country_code: string
          show_country: boolean
        }[]
      }
      withdraw_ai_consent: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      withdraw_area_agreement: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      withdraw_experience_consent: {
        Args: { interaction_id: string }
        Returns: undefined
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
