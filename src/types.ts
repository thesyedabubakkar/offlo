export type Role = 'Admin' | 'Member' | 'Viewer';

export interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  initials: string;
  role: Role;
  color: string;
}

export interface Label {
  id: string;
  name: string;
  color: string; // hex or tailwind class
  bgClass: string;
  textClass: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface Comment {
  id: string;
  memberId: string;
  memberName: string;
  memberInitials: string;
  memberColor: string;
  text: string;
  createdAt: string;
}

export type EngineeringStream = 'feature' | 'bug' | 'test' | 'process';
export type EngineeringStatus = 'backlog' | 'in_progress' | 'in_review' | 'done';
export type EngineeringPriority = 'low' | 'medium' | 'high' | 'critical';

export interface EngineeringItemMeta {
  // Features (Implementation)
  branchName?: string;
  prUrlOrNumber?: string;
  storyPoints?: number;
  // Bugs
  severity?: 'minor' | 'major' | 'critical' | 'blocker';
  reproductionSteps?: string;
  // Tests
  testType?: 'Unit' | 'Integration' | 'E2E' | 'Manual' | 'Security';
  testResult?: 'pending' | 'passed' | 'failed' | 'blocked';
  // Software Engineering Process
  processStage?:
    | 'RFC & Architecture'
    | 'Code Review & Lint'
    | 'CI/CD Pipeline'
    | 'Security Audit'
    | 'Staging Deployment'
    | 'Production Release';
  approvedBy?: string;
}

export interface EngineeringItem {
  id: string;
  stream: EngineeringStream;
  title: string;
  description?: string;
  status: EngineeringStatus;
  priority: EngineeringPriority;
  assigneeName?: string;
  assigneeInitials?: string;
  assigneeColor?: string;
  meta?: EngineeringItemMeta;
  createdAt: string;
  completedAt?: string;
}

export interface CardDedicatedBoard {
  enabled: boolean;
  notes?: string;
  items: EngineeringItem[];
}

export interface Card {
  id: string;
  listId: string;
  title: string;
  description: string;
  labelIds: string[];
  memberIds: string[];
  dueDate?: string; // ISO date string YYYY-MM-DD or readable
  dueTime?: string; // 24-hour time string HH:mm e.g. "14:30"
  alarmReminder?: 'none' | 'at_due_time' | '15m_before' | '1h_before' | '1d_before';
  alarmFired?: boolean;
  dueComplete?: boolean;
  checklists: Checklist[];
  comments: Comment[];
  coverColor?: string;
  coverImage?: string;
  coverType?: 'color' | 'gradient' | 'image';
  customFields?: {
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
    storyPoints?: number;
    client?: string;
    stage?: string;
    [key: string]: any;
  };
  dedicatedBoard?: CardDedicatedBoard;
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  boardId: string;
  title: string;
  cardIds: string[];
}

export interface Board {
  id: string;
  workspaceId: string;
  title: string;
  background: string; // gradient or solid
  starred: boolean;
  visibility: 'workspace' | 'private' | 'public';
  ownerId?: string;
  lists: List[];
  labels: Label[];
  shareToken?: string;
  shareRole?: Role;
  shareEnabled?: boolean;
  members?: Member[];
  memberIds?: string[];
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  type?: 'personal' | 'team';
  visibility?: 'private' | 'team' | 'public';
  ownerId?: string;
  shareToken?: string;
  shareRole?: Role;
  shareEnabled?: boolean;
  members: Member[];
  boardIds: string[];
  isPro?: boolean;
  proActivatedAt?: string;
  proPlanType?: 'lifetime_50';
}

export type EmailTriggerType = 
  | 'card_assigned'
  | 'card_moved'
  | 'due_date_set'
  | 'comment_added'
  | 'card_completed'
  | 'member_invited'
  | 'workspace_invited';

export interface EmailNotification {
  id: string;
  toEmail: string;
  toName: string;
  subject: string;
  triggerType: EmailTriggerType;
  boardTitle: string;
  cardTitle?: string;
  previewSnippet: string;
  htmlContent: string;
  sentAt: string;
  read: boolean;
}

export interface AutomationSettings {
  enabled: boolean;
  notifyOnAssign: boolean;
  notifyOnMove: boolean;
  notifyOnDueDate: boolean;
  notifyOnComment: boolean;
  notifyOnComplete: boolean;
  defaultEmail: string;
  autoCompleteOnMoveToDone?: boolean;
  autoCompleteOnChecklistDone?: boolean;
  autoMoveToDoneOnComplete?: boolean;
}

export type ButlerTriggerType =
  | 'checklist_completed'
  | 'moved_to_done'
  | 'card_created'
  | 'due_date_passed';

export type ButlerActionType =
  | 'move_to_done'
  | 'mark_due_complete'
  | 'set_priority_urgent'
  | 'send_email_alert';

export interface ButlerRule {
  id: string;
  title: string;
  description: string;
  trigger: ButlerTriggerType;
  action: ButlerActionType;
  enabled: boolean;
  executionsCount: number;
  lastExecutedAt?: string;
}

export type ActiveView = 'board' | 'planner' | 'table' | 'inbox' | 'engineering';
export type ScreenMode = 'home' | 'board';
export type LayoutOrientation = 'side-by-side' | 'stacked';
