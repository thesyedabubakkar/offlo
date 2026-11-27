export type LanguageCode =
  | 'en'    // English (Global)
  | 'es'    // Spanish (Español)
  | 'fr'    // French (Français)
  | 'ar'    // Arabic (العربية) - RTL
  | 'pt'    // Portuguese (Português)
  | 'de'    // German (Deutsch)
  | 'it'    // Italian (Italiano)
  | 'ru'    // Russian (Русский)
  | 'hi'    // Hindi (हिन्दी)
  | 'bn'    // Bengali (বাংলা)
  | 'ur'    // Urdu (اردو) - RTL
  | 'zh-CN' // Chinese Simplified (简体中文)
  | 'zh-TW' // Chinese Traditional (繁體中文)
  | 'ja'    // Japanese (日本語)
  | 'ko'    // Korean (한국어)
  | 'id'    // Indonesian (Bahasa Indonesia)
  | 'tr'    // Turkish (Türkçe)
  | 'vi'    // Vietnamese (Tiếng Việt)
  | 'th'    // Thai (ไทย)
  | 'nl'    // Dutch (Nederlands)
  | 'pl'    // Polish (Polski)
  | 'sv'    // Swedish (Svenska)
  | 'fil'   // Filipino (Tagalog)
  | 'sw';   // Swahili (Kiswahili)

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
  region: string;
}

export type TranslationKey =
  // Common & Actions
  | 'app_name'
  | 'search'
  | 'save'
  | 'cancel'
  | 'delete'
  | 'edit'
  | 'create'
  | 'back'
  | 'close'
  | 'done'
  | 'remove'
  | 'copy'
  | 'copied'
  | 'loading'
  | 'dismiss'
  | 'open'
  | 'settings'
  | 'confirm'

  // Navigation & Top Bar
  | 'nav_home'
  | 'nav_boards'
  | 'nav_workspaces'
  | 'nav_switch_workspace'
  | 'nav_switch_board'
  | 'nav_create_card'
  | 'nav_create_board'
  | 'nav_notifications'
  | 'nav_automations'
  | 'nav_demo_studio'
  | 'nav_corporate'
  | 'nav_language'
  | 'nav_select_language'
  | 'nav_search_placeholder'

  // Workspace & Home
  | 'ws_recently_viewed'
  | 'ws_personal'
  | 'ws_private'
  | 'ws_public'
  | 'ws_members'
  | 'ws_templates'
  | 'ws_new_workspace'
  | 'ws_create_new_board'
  | 'ws_only_visible_to_you'
  | 'ws_shared_with_team'

  // Kanban Board & Lists
  | 'board_add_list'
  | 'board_add_card'
  | 'board_list_title_placeholder'
  | 'board_card_title_placeholder'
  | 'board_filter'
  | 'board_share'
  | 'board_starred'
  | 'board_lists_count'
  | 'board_cards_count'

  // Cards & Details
  | 'card_details'
  | 'card_description'
  | 'card_description_placeholder'
  | 'card_due_date'
  | 'card_due_time'
  | 'card_labels'
  | 'card_checklists'
  | 'card_add_checklist'
  | 'card_comments'
  | 'card_add_comment'
  | 'card_priority'
  | 'card_priority_low'
  | 'card_priority_medium'
  | 'card_priority_high'
  | 'card_priority_urgent'
  | 'card_mark_completed'
  | 'card_completed'
  | 'card_active'

  // Deadlines & Alarms
  | 'alarm_title'
  | 'alarm_overdue'
  | 'alarm_due_now'
  | 'alarm_reminder_label'
  | 'alarm_at_deadline'
  | 'alarm_15m_before'
  | 'alarm_1h_before'
  | 'alarm_1d_before'
  | 'alarm_none'
  | 'alarm_test_chime'
  | 'alarm_snooze_10m'
  | 'alarm_open_card'

  // Sharing & Collaboration
  | 'collab_share_board'
  | 'collab_share_workspace'
  | 'collab_copy_link'
  | 'collab_link_copied'
  | 'collab_join_with_link'
  | 'collab_join_board'
  | 'collab_paste_link_placeholder'
  | 'collab_role_admin'
  | 'collab_role_member'
  | 'collab_role_viewer'
  | 'collab_invite_email_placeholder'
  | 'collab_send_invite'

  // Presets & Dates
  | 'date_today'
  | 'date_tomorrow'
  | 'date_this_friday'
  | 'date_next_week';

export type TranslationDictionary = Record<TranslationKey, string>;
