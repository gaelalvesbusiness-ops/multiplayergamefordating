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
      friendships: {
        Row: {
          created_at: string
          id: string
          last_room_at: string
          player_one_id: string
          player_two_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_room_at?: string
          player_one_id: string
          player_two_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_room_at?: string
          player_one_id?: string
          player_two_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'friendships_player_one_id_fkey'
            columns: ['player_one_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'friendships_player_two_id_fkey'
            columns: ['player_two_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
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
      accept_quiz: { Args: { session_id: string }; Returns: string }
      accept_truth_or_dare: { Args: { game_id: string }; Returns: string }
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
      answer_couple_invitation: {
        Args: { accept: boolean; couple_id: string }
        Returns: string
      }
      answer_couple_link: {
        Args: { accept: boolean; invitation_token: string }
        Returns: {
          couple_id: string
          status: string
        }[]
      }
      answer_truth_or_dare_raise: {
        Args: { accept: boolean; game_id: string }
        Returns: number
      }
      block_player: { Args: { target: string }; Returns: undefined }
      can_skip_quiz_questions: { Args: { session_id: string }; Returns: boolean }
      cancel_couple_invitation: { Args: { couple_id: string }; Returns: string }
      cancel_interaction: {
        Args: { interaction_id: string }
        Returns: undefined
      }
      cancel_invitation: { Args: { invitation_id: string }; Returns: undefined }
      check_couple_link: {
        Args: { invitation_token: string }
        Returns: {
          couple_id: string
          expires_at: string
          inviter_avatar_id: string
          inviter_username: string
          is_own: boolean
          status: string
        }[]
      }
      check_invitation: {
        Args: { invitation_token: string }
        Returns: {
          expires_at: string
          is_own: boolean
          room_id: string
          status: string
        }[]
      }
      choose_card_option: {
        Args: { option: string; session_id: string; turn: number }
        Returns: string
      }
      choose_truth_or_dare_for_partner: {
        Args: { game_id: string; kind: string; turn_number: number }
        Returns: string
      }
      close_card_game_photo: { Args: { photo_id: string }; Returns: string }
      close_quiz: { Args: { session_id: string }; Returns: string }
      close_room: { Args: { room_id: string }; Returns: undefined }
      close_truth_or_dare: { Args: { game_id: string }; Returns: string }
      close_truth_or_dare_photo: { Args: { photo_id: string }; Returns: string }
      complete_turn: {
        Args: { session_id: string; turn: number }
        Returns: undefined
      }
      create_couple_link: {
        Args: Record<PropertyKey, never>
        Returns: {
          couple_id: string
          expires_at: string
          token: string
        }[]
      }
      create_invitation: {
        Args: Record<PropertyKey, never>
        Returns: {
          expires_at: string
          id: string
          token: string
        }[]
      }
      create_quiz_question: {
        Args: { body: string; options: string[]; partner_id: string }
        Returns: { question_id: string; remaining: number }[]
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
      delete_quiz_question: { Args: { question_id: string }; Returns: undefined }
      draw_card: {
        Args: { session_id: string; turn: number }
        Returns: undefined
      }
      draw_couple_activity: {
        Args: { card_number: number; session_id: string }
        Returns: {
          activity_id: string
          card_status: string
          drawn_card: number
        }[]
      }
      draw_seduction_card: {
        Args: { session_id: string; turn: number }
        Returns: undefined
      }
      end_ai_conversation: {
        Args: { conversation_id: string }
        Returns: undefined
      }
      end_couple_session: { Args: { session_id: string }; Returns: string }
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
      get_avatar_creator: {
        Args: Record<PropertyKey, never>
        Returns: {
          item_id: string
          part_id: string
          slot: string
          sort_order: number
          unlocked: boolean
        }[]
      }
      get_avatar_looks: {
        Args: { players: string[] }
        Returns: {
          look: Json
          player_id: string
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
      get_card_game: { Args: { room_id: string }; Returns: Json }
      get_card_game_turns: {
        Args: { session_id: string }
        Returns: {
          actor: string
          card_id: string
          chooser_id: string
          multiplier: number
          option: string
          outcome: string
          player_id: string
          player_one_points: number
          player_two_points: number
          resolved_at: string
          responses: Json
          special_id: string
          turn_number: number
        }[]
      }
      get_couple_activity_progress: {
        Args: { couple_id: string }
        Returns: {
          activity_id: string
          done_count: number
          last_done_at: string
          skipped_count: number
        }[]
      }
      get_couple_history: {
        Args: { couple_id: string }
        Returns: {
          detail: number
          finished_at: string
          game: string
          id: string
          result: string
          started_at: string
        }[]
      }
      get_couple_insights: {
        Args: { couple_id: string }
        Returns: {
          category_id: string
          questions: number
          quizzes: number
          same: number
        }[]
      }
      get_couple_sessions: {
        Args: { couple_id: string }
        Returns: {
          card_activity_id: string
          card_number: number
          card_status: string
          created_at: string
          done_count: number
          ended_at: string
          ended_by_me: boolean
          level: number
          my_joined: boolean
          my_level: number
          my_max_level: number
          partner_joined: boolean
          session_id: string
          skipped_count: number
          started_at: string
          started_by_me: boolean
          status: string
          updated_at: string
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
      get_my_cosmetics: {
        Args: Record<PropertyKey, never>
        Returns: {
          card_design: string
        }[]
      }
      get_my_avatar_look: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_couples: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          both_in_area: boolean
          closed_at: string
          closed_by_me: boolean
          couple_id: string
          created_at: string
          expires_at: string
          invited_by_me: boolean
          invited_via: string
          match_id: string
          my_activities: boolean
          my_focuses: string[]
          my_joined: boolean
          my_max_level: number
          partner_activities: boolean
          partner_avatar_id: string
          partner_id: string
          partner_joined: boolean
          partner_username: string
          room_id: string
          started_at: string
          status: string
          updated_at: string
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
      get_my_friends: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_id: string
          friends_since: string
          last_played_at: string
          player_id: string
          room_id: string
          username: string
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
      get_my_purchases: {
        Args: Record<PropertyKey, never>
        Returns: {
          auto_renews: boolean
          expires_at: string
          item_id: string
          purchased_at: string
          status: string
          store: string
        }[]
      }
      get_my_quiz_questions: {
        Args: Record<PropertyKey, never>
        Returns: {
          body: string
          created_at: string
          expires_at: string
          options: string[]
          partner_avatar_id: string
          partner_id: string
          partner_username: string
          question_id: string
          status: string
          updated_at: string
          used_at: string
        }[]
      }
      get_my_quizzes: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          category_id: string
          closed_at: string
          closed_by_me: boolean
          completed_at: string
          context: string
          created_at: string
          expires_at: string
          invited_by_me: boolean
          last_activity_at: string
          match_id: string
          my_answers: number
          partner_answers: number
          partner_avatar_id: string
          partner_id: string
          partner_username: string
          question_ids: string[]
          room_id: string
          session_id: string
          status: string
          unread_answers: number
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
      get_my_truth_or_dare_games: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_at: string
          closed_at: string
          closed_by_me: boolean
          completed_at: string
          context: string
          created_at: string
          done_count: number
          expires_at: string
          game_id: string
          invited_by_me: boolean
          last_activity_at: string
          level: number
          match_id: string
          max_level: number
          my_level: number
          my_turn: boolean
          partner_avatar_id: string
          partner_has_chosen: boolean
          partner_id: string
          partner_username: string
          passed_count: number
          proposed_by_me: boolean
          proposed_level: number
          room_id: string
          segments: string[]
          started_at: string
          status: string
          turn_count: number
          turn_number: number
          turn_status: string
        }[]
      }
      get_push_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          devices: number
          invitations: boolean
          matches: boolean
          messages: boolean
        }[]
      }
      get_quiz_answers: {
        Args: { session_id: string }
        Returns: {
          answered_at: string
          by_me: boolean
          option_id: string
          question_id: string
          question_number: number
        }[]
      }
      get_quiz_custom_questions: {
        Args: { session_id: string }
        Returns: { body: string; options: string[]; question_id: string }[]
      }
      get_quiz_partners: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_id: string
          context: string
          player_id: string
          room_id: string
          username: string
        }[]
      }
      get_quiz_question_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          available: boolean
          max_length: number
          option_max_length: number
          per_day: number
          receive: boolean
          remaining: number
          resets_at: string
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
      get_shop: {
        Args: Record<PropertyKey, never>
        Returns: {
          apple_product_id: string
          from_premium: boolean
          google_base_plan_id: string
          google_product_id: string
          included_in_premium: boolean
          item_id: string
          kind: string
          labels: Json
          on_sale: boolean
          owned: boolean
          owned_until: string
          sort_order: number
        }[]
      }
      get_truth_or_dare_couple: {
        Args: { game_id: string }
        Returns: {
          available: boolean
          my_together: boolean
          partner_together: boolean
        }[]
      }
      get_truth_or_dare_mode: {
        Args: { game_id: string }
        Returns: {
          in_person: boolean
          max_length: number
          me_in_person: boolean
          partner_in_person: boolean
          responses_on: boolean
        }[]
      }
      get_truth_or_dare_partners: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_id: string
          context: string
          player_id: string
          room_id: string
          username: string
        }[]
      }
      get_truth_or_dare_photo_consent: {
        Args: { game_id: string }
        Returns: {
          age_checked: boolean
          available: boolean
          my_agreed: boolean
          notice_version: string
          partner_agreed: boolean
        }[]
      }
      get_truth_or_dare_photos: {
        Args: { game_id: string }
        Returns: {
          closed_at: string
          created_at: string
          expires_at: string
          height: number
          opened_at: string
          photo_id: string
          prompt_id: string
          reported_by_me: boolean
          sent_by_me: boolean
          status: string
          turn_number: number
          width: number
        }[]
      }
      get_truth_or_dare_turns: {
        Args: { game_id: string }
        Returns: {
          activity_id: string
          by_me: boolean
          chosen_kind: string
          landing: number
          level: number
          prompt_id: string
          resolved_at: string
          resolved_by_me: boolean
          responses: Json
          segment_id: string
          spun_at: string
          status: string
          turn_number: number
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
      invite_couple_partner: {
        Args: { partner_id: string }
        Returns: {
          couple_id: string
          status: string
        }[]
      }
      invite_to_quiz: {
        Args: { category_id?: string; partner_id: string; question_count?: number }
        Returns: {
          session_id: string
          status: string
        }[]
      }
      invite_to_truth_or_dare: {
        Args: { partner_id: string; turn_count?: number }
        Returns: {
          game_id: string
          status: string
        }[]
      }
      join_couple_activities: {
        Args: { couple_id: string; language: string; notice_version: string }
        Returns: boolean
      }
      join_couple_session: {
        Args: {
          level: number
          packs: string[]
          session_id: string
          together: boolean
        }
        Returns: {
          session_level: number
          status: string
        }[]
      }
      join_couples_mode: {
        Args: { couple_id: string; language: string; notice_version: string }
        Returns: boolean
      }
      join_tic_tac_toe: { Args: { game_id: string }; Returns: undefined }
      leave_couple_activities: { Args: { couple_id: string }; Returns: undefined }
      leave_couples_mode: { Args: { couple_id: string }; Returns: string }
      like_player: {
        Args: { target: string }
        Returns: {
          match_id: string
          outcome: string
        }[]
      }
      lower_card_game_level: {
        Args: { level: number; session_id: string }
        Returns: number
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
      mark_quiz_read: { Args: { session_id: string }; Returns: undefined }
      // Migration 51 (add_moderation_console), written by hand until it's applied to a project.
      moderation_add_report_note: {
        Args: { note: string; report_id: string }
        Returns: undefined
      }
      moderation_get_report: {
        Args: { report_id: string }
        Returns: {
          context: string
          created_at: string
          details: string | null
          interaction_id: string | null
          interaction_messages: number | null
          moderator_note: string | null
          photo: Json | null
          question: Json | null
          reason: string
          reported_id: string | null
          reported_username: string | null
          reporter_id: string | null
          reporter_username: string | null
          reports_about_player: number | null
          response: Json | null
          restrictions: Json
          reviewed_at: string | null
          status: string
        }[]
      }
      moderation_get_report_history: {
        Args: { report_id: string }
        Returns: {
          created_at: string
          from_status: string | null
          moderator_username: string | null
          note: string | null
          to_status: string | null
          what: string
        }[]
      }
      moderation_lift_restriction: {
        Args: { action_id: string; note: string }
        Returns: undefined
      }
      moderation_list_reports: {
        Args: {
          before_created_at?: string
          before_id?: string
          context_filter?: string
          page_size?: number
          reason_filter?: string
          status_filter?: string
        }
        Returns: {
          context: string
          created_at: string
          evidence: string | null
          has_details: boolean
          open_reports_about_player: number
          player_restricted: boolean
          reason: string
          report_id: string
          reported_id: string | null
          reported_username: string | null
          reporter_id: string | null
          reporter_username: string | null
          reviewed_at: string | null
          status: string
        }[]
      }
      moderation_restrict_player: {
        Args: { action: string; days?: number; reason: string; report_id: string }
        Returns: string
      }
      moderation_set_report_status: {
        Args: { note?: string; report_id: string; status: string }
        Returns: undefined
      }
      open_card_game_photo: {
        Args: { photo_id: string }
        Returns: {
          height: number
          image: string
          status: string
          width: number
        }[]
      }
      open_couple_room: { Args: { couple_id: string }; Returns: string }
      open_truth_or_dare_photo: {
        Args: { photo_id: string }
        Returns: {
          height: number
          image: string
          status: string
          width: number
        }[]
      }
      play_tic_tac_toe: {
        Args: { game_id: string; move_number: number; square: number }
        Returns: undefined
      }
      register_push_device: { Args: { platform: string; token: string }; Returns: undefined }
      remove_couple_partner: { Args: { couple_id: string }; Returns: string }
      remove_friend: { Args: { player_id: string }; Returns: undefined }
      remove_match: { Args: { match_id: string }; Returns: undefined }
      report_ai_message: {
        Args: { details?: string; message_id: string; reason: string }
        Returns: undefined
      }
      report_card_game_photo: {
        Args: { details?: string; photo_id: string; reason: string }
        Returns: undefined
      }
      report_game_response: {
        Args: { details?: string; reason: string; response_id: string }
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
      report_quiz_question: {
        Args: {
          details?: string
          question_number: number
          reason: string
          session_id: string
        }
        Returns: undefined
      }
      report_truth_or_dare_photo: {
        Args: { details?: string; photo_id: string; reason: string }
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
      resolve_card_turn: {
        Args: { outcome: string; session_id: string; turn: number }
        Returns: undefined
      }
      resolve_couple_activity: {
        Args: { card_number: number; outcome: string; session_id: string }
        Returns: string
      }
      resolve_truth_or_dare_turn: {
        Args: { game_id: string; outcome: string; turn_number: number }
        Returns: string
      }
      restart_game: { Args: { session_id: string }; Returns: undefined }
      save_avatar_look: { Args: { look?: Json }; Returns: undefined }
      send_card_game_photo: {
        Args: { image: string; session_id: string; turn_number: number }
        Returns: string
      }
      send_card_game_response: {
        Args: { body: string; client_id: string; session_id: string; turn: number }
        Returns: {
          response_id: string
          sent_at: string
        }[]
      }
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
      send_truth_or_dare_photo: {
        Args: { game_id: string; image: string; turn_number: number }
        Returns: string
      }
      send_truth_or_dare_response: {
        Args: {
          body?: string
          choice?: number
          client_id: string
          game_id: string
          turn_number: number
        }
        Returns: {
          response_id: string
          sent_at: string
        }[]
      }
      set_card_design: { Args: { design?: string }; Returns: undefined }
      set_card_game_photos: {
        Args: {
          agree: boolean
          language?: string
          notice_version?: string
          session_id: string
        }
        Returns: boolean
      }
      set_card_game_ready: {
        Args: {
          deck: string
          level?: number
          ready: boolean
          room_id: string
          web_content?: boolean
        }
        Returns: undefined
      }
      set_couple_focuses: {
        Args: { couple_id: string; focuses: string[] }
        Returns: string[]
      }
      set_experience_preferences: {
        Args: { open_to_invitations: boolean; themes: string[] }
        Returns: undefined
      }
      set_push_preferences: {
        Args: { invitations: boolean; matches: boolean; messages: boolean }
        Returns: undefined
      }
      set_quiz_question_preference: { Args: { receive: boolean }; Returns: undefined }
      set_ready: {
        Args: { ready: boolean; room_id: string }
        Returns: undefined
      }
      set_truth_or_dare_level: {
        Args: { game_id: string; level: number }
        Returns: {
          game_level: number
          proposed_level: number
          status: string
        }[]
      }
      set_truth_or_dare_photos: {
        Args: {
          agree: boolean
          game_id: string
          language?: string
          notice_version?: string
        }
        Returns: string[]
      }
      set_truth_or_dare_in_person: {
        Args: { game_id: string; in_person: boolean }
        Returns: boolean
      }
      set_truth_or_dare_together: {
        Args: { game_id: string; packs: string[]; together: boolean }
        Returns: string[]
      }
      skip_player: { Args: { target: string }; Returns: undefined }
      spin_truth_or_dare: {
        Args: { game_id: string; turn_number: number }
        Returns: {
          activity_id: string
          landing: number
          prompt_id: string
          segment_id: string
          spun_turn: number
          turn_status: string
        }[]
      }
      start_couple_session: { Args: { couple_id: string }; Returns: string }
      submit_quiz_answer: {
        Args: {
          client_id: string
          option_id: string
          question_number: number
          session_id: string
        }
        Returns: {
          answered_at: string
          status: string
        }[]
      }
      unblock_player: { Args: { target: string }; Returns: undefined }
      unregister_push_device: { Args: { token: string }; Returns: undefined }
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
      update_quiz_question: {
        Args: { body: string; options: string[]; question_id: string }
        Returns: undefined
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
      withdraw_game_response: {
        Args: { response_id: string }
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
