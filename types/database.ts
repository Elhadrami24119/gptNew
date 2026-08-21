export type MessageRole = "user" | "assistant" | "system";
export type ThemeMode = "light" | "dark" | "system";
export type ReasoningLevel = "fast" | "standard" | "deep" | "maximum";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  model: string;
  reasoning_level: ReasoningLevel;
  is_pinned: boolean;
  pinned_at: string | null;
  is_public: boolean;
  share_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  model: string | null;
  created_at: string;
}

export interface Attachment {
  id: string;
  message_id: string | null;
  user_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  mime_type: string;
  created_at: string;
}

export interface AiModel {
  id: string;
  provider: string;
  model_id: string;
  display_name: string;
  description: string | null;
  supports_vision: boolean;
  supports_reasoning: boolean;
  supports_streaming: boolean;
  is_enabled: boolean;
  created_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: ThemeMode;
  default_model: string;
  default_reasoning_level: ReasoningLevel;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at" | "updated_at">>;
      };
      conversations: {
        Row: Conversation;
        Insert: Omit<Conversation, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Conversation, "id" | "created_at" | "updated_at">>;
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, "id" | "created_at">;
        Update: Partial<Omit<Message, "id" | "created_at">>;
      };
      attachments: {
        Row: Attachment;
        Insert: Omit<Attachment, "id" | "created_at">;
        Update: Partial<Omit<Attachment, "id" | "created_at">>;
      };
      ai_models: {
        Row: AiModel;
        Insert: Omit<AiModel, "id" | "created_at">;
        Update: Partial<Omit<AiModel, "id" | "created_at">>;
      };
      user_settings: {
        Row: UserSettings;
        Insert: Omit<UserSettings, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<UserSettings, "id" | "created_at" | "updated_at">>;
      };
    };
    Enums: {
      message_role: MessageRole;
      theme_mode: ThemeMode;
    };
  };
}
