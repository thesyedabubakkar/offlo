export interface TemplateAutomation {
  id: string;
  name: string;
  triggerDescription: string;
  actionDescription: string;
  type: 'daily_routine' | 'card_movement' | 'overdue_escalation' | 'auto_cleanup';
  enabledByDefault: boolean;
}

export interface TemplateCardItem {
  title: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  tag?: string;
  dueDateOffsetDays?: number;
  assignee?: string;
  checklist?: string[];
}

export interface OffloTemplate {
  id: string;
  title: string;
  category: 'Engineering' | 'Design' | 'Marketing' | 'Productivity' | 'Operations' | 'Remote Work' | 'Daily Routines';
  description: string;
  author: string;
  badge?: string;
  bg: string;
  uses: string;
  isPopular: boolean;
  rolePreset?: string;
  setupTime?: string;
  complexity?: 'Beginner' | 'Intermediate' | 'Advanced';
  automations?: TemplateAutomation[];
  lists: {
    title: string;
    cards: (string | TemplateCardItem)[];
  }[];
}

export const TEMPLATE_CATEGORIES = [
  'All',
  'Daily Routines',
  'Engineering',
  'Productivity',
  'Operations',
  'Marketing',
  'Design',
  'Remote Work',
] as const;

export const POPULAR_TEMPLATES: OffloTemplate[] = [
  // --- NEW: Daily Task & Automation Templates ---
  {
    id: 'executive-daily-os',
    title: 'Executive Daily Operating System',
    category: 'Daily Routines',
    description: 'High-leverage morning prioritization, deep work blocks, delegation tracking, and evening shutdown review.',
    author: 'Founder & CEO Guild',
    badge: 'Daily Powerhouse',
    bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #0f172a 100%)',
    uses: '240k uses',
    isPopular: true,
    rolePreset: 'Founders, Executives, Team Leads',
    setupTime: 'Instant (15s)',
    complexity: 'Beginner',
    automations: [
      {
        id: 'auto-daily-standup-reset',
        name: '🌅 Daily Morning Routine Reset',
        triggerDescription: 'Every morning at 08:00 AM',
        actionDescription: 'Generate today\'s priority cards with morning triage checklist',
        type: 'daily_routine',
        enabledByDefault: true,
      },
      {
        id: 'auto-escalate-today',
        name: '🔥 Auto-Prioritize Due Today',
        triggerDescription: 'When card due date matches today',
        actionDescription: 'Escalate card priority to Urgent & highlight in Today\'s Focus',
        type: 'overdue_escalation',
        enabledByDefault: true,
      },
      {
        id: 'auto-evening-cleanup',
        name: '✨ End-of-Day Done Archiver',
        triggerDescription: 'Daily at 08:00 PM',
        actionDescription: 'Consolidate completed items and generate daily productivity score',
        type: 'auto_cleanup',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: '🎯 Today\'s Top 3 Priorities',
        cards: [
          {
            title: 'Close Q4 Enterprise Partner Agreement',
            priority: 'Urgent',
            tag: 'Strategic',
            checklist: ['Review indemnification clause', 'Confirm wire transfer SLA', 'Send docusign link'],
          },
          {
            title: 'Host Product All-Hands on AI Automations',
            priority: 'High',
            tag: 'Team Sync',
            checklist: ['Prepare 5-slide deck', 'Demo live daily routine runner'],
          },
          {
            title: 'Audit Weekly Burn Rate & Cloud Infra Tier',
            priority: 'Medium',
            tag: 'Finance',
          },
        ],
      },
      {
        title: '⚡ Deep Work Focus Blocks',
        cards: [
          {
            title: '90-min uninterrupted product roadmap refinement',
            priority: 'High',
            tag: 'Deep Work',
          },
          {
            title: 'Review and approve 3 pending engineering PRs',
            priority: 'Medium',
            tag: 'Review',
          },
        ],
      },
      {
        title: '⏳ Delegated & Waiting On',
        cards: [
          {
            title: 'Awaiting revised marketing copy from agency',
            priority: 'Low',
            tag: 'External',
          },
          {
            title: 'Legal counsel feedback on privacy policy update',
            priority: 'Medium',
            tag: 'Legal',
          },
        ],
      },
      {
        title: '🏆 Done & Daily Wins',
        cards: [
          {
            title: 'Finalized executive dashboard KPI targets',
            priority: 'Medium',
            tag: 'Shipped',
          },
        ],
      },
    ],
  },
  {
    id: 'developer-daily-standup',
    title: 'Developer Daily Standup & Sprints',
    category: 'Daily Routines',
    description: 'Track daily engineering blockers, PR code reviews, CI/CD deploys, and automate sprint card progression.',
    author: 'DevOps & Offlo Core',
    badge: 'Developer Choice',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0369a1 100%)',
    uses: '310k uses',
    isPopular: true,
    rolePreset: 'Engineers, Tech Leads, Scrum Masters',
    setupTime: 'Instant (20s)',
    complexity: 'Intermediate',
    automations: [
      {
        id: 'auto-standup-generator',
        name: '📅 Morning Standup Card Generator',
        triggerDescription: 'Every weekday morning at 09:30 AM',
        actionDescription: 'Creates today\'s standup card with yesterday/today/blockers template',
        type: 'daily_routine',
        enabledByDefault: true,
      },
      {
        id: 'auto-move-pr-review',
        name: '👀 Auto-Move to Review on PR Link',
        triggerDescription: 'When GitHub or GitLab PR URL is attached',
        actionDescription: 'Move card to "Code Review" and assign peer reviewer',
        type: 'card_movement',
        enabledByDefault: true,
      },
      {
        id: 'auto-complete-on-all-checks',
        name: '✅ Auto-Move to Done on Checklist 100%',
        triggerDescription: 'When all items on card checklist are checked',
        actionDescription: 'Move card to "Shipped Today" and fire celebration confetti',
        type: 'card_movement',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: '📋 Today\'s Standup Focus',
        cards: [
          {
            title: 'Optimize API response latency for workspace loading',
            priority: 'High',
            tag: 'Performance',
            checklist: ['Profile MySQL query execution', 'Add Redis memory cache index', 'Benchmark with k6'],
          },
          {
            title: 'Fix touch event drag jitter on mobile Android webview',
            priority: 'Urgent',
            tag: 'Bug',
          },
        ],
      },
      {
        title: '💻 In Progress (Active Dev)',
        cards: [
          {
            title: 'Migrate OAuth token refresh to background worker',
            priority: 'Medium',
            tag: 'Security',
          },
        ],
      },
      {
        title: '🔍 Code Review (PRs)',
        cards: [
          {
            title: 'PR #204: Automated Daily Task Routine Runner',
            priority: 'High',
            tag: 'PR Review',
          },
        ],
      },
      {
        title: '🚀 Shipped Today',
        cards: [
          {
            title: 'Upgraded Google GIS Identity Token Client',
            priority: 'Low',
            tag: 'Production',
          },
        ],
      },
    ],
  },
  {
    id: 'sales-daily-outreach',
    title: 'Sales & Client Daily Pipeline',
    category: 'Daily Routines',
    description: 'Systematic daily lead prospecting, follow-up touchpoints, proposal handoffs, and won-deal celebrations.',
    author: 'Revenue Team',
    badge: 'Revenue Builder',
    bg: 'linear-gradient(135deg, #064e3b 0%, #065f46 45%, #047857 100%)',
    uses: '175k uses',
    isPopular: true,
    rolePreset: 'Account Executives, SDRs, Growth Teams',
    setupTime: 'Instant (15s)',
    complexity: 'Beginner',
    automations: [
      {
        id: 'auto-daily-outreach-targets',
        name: '📞 Daily Prospecting Target Setup',
        triggerDescription: 'Every morning at 09:00 AM',
        actionDescription: 'Populates top 5 target accounts needing touchpoint today',
        type: 'daily_routine',
        enabledByDefault: true,
      },
      {
        id: 'auto-followup-aging',
        name: '⏰ 48-Hour Stale Alert',
        triggerDescription: 'When card sits in Outreach for 2 days without update',
        actionDescription: 'Flag as "Follow-Up Overdue" and bump priority to Urgent',
        type: 'overdue_escalation',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: '🎯 Daily Target Prospects',
        cards: [
          {
            title: 'Acme Technologies - CTO outreach',
            priority: 'High',
            tag: 'Cold Pitch',
            checklist: ['Personalize value pitch', 'Send tailored product demo video', 'Connect on LinkedIn'],
          },
          {
            title: 'Starlight Media - Enterprise Pilot',
            priority: 'Urgent',
            tag: 'Warm Lead',
          },
        ],
      },
      {
        title: '💬 Contacted Today',
        cards: [
          {
            title: 'Apex Dynamics - Scheduled 20-min demo call',
            priority: 'Medium',
            tag: 'Call Booked',
          },
        ],
      },
      {
        title: '📑 Proposal & Contract Review',
        cards: [
          {
            title: 'Send enterprise terms agreement to Vanguard Ltd',
            priority: 'High',
            tag: 'Closing',
          },
        ],
      },
      {
        title: '🎉 Deals Closed & Won',
        cards: [
          {
            title: 'Nexus Corp - Annual Unlimited Plan ($14,400)',
            priority: 'Low',
            tag: 'Won',
          },
        ],
      },
    ],
  },
  {
    id: 'creator-daily-publishing',
    title: 'Content Creator Daily Rhythm',
    category: 'Daily Routines',
    description: 'Keep your daily publishing consistency alive across YouTube, Twitter/X, Newsletters, and Short-form video.',
    author: 'Creator Guild',
    badge: 'Creator OS',
    bg: 'linear-gradient(135deg, #701a75 0%, #86198f 50%, #d946ef 100%)',
    uses: '130k uses',
    isPopular: false,
    rolePreset: 'Content Creators, Marketers, Solo Builders',
    setupTime: 'Instant (10s)',
    complexity: 'Beginner',
    automations: [
      {
        id: 'auto-daily-content-prompt',
        name: '💡 Daily Content Hook Generator',
        triggerDescription: 'Every morning at 08:30 AM',
        actionDescription: 'Generates daily brainstorm slot with 3 viral format prompts',
        type: 'daily_routine',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: '💡 Daily Brainstorm & Hooks',
        cards: [
          {
            title: 'Thread: "10 micro-automations saving 5 hours every week"',
            priority: 'High',
            tag: 'Twitter/X',
          },
          {
            title: 'Shorts: Fast walkthrough of Offlo Daily Tasks',
            priority: 'Medium',
            tag: 'Reels/Shorts',
          },
        ],
      },
      {
        title: '✍️ Drafting & Scripting',
        cards: [
          {
            title: 'Weekly Substack newsletter issue #48',
            priority: 'High',
            tag: 'Newsletter',
          },
        ],
      },
      {
        title: '🎬 Scheduled for Today',
        cards: [
          {
            title: 'Publish Product Demo to LinkedIn at 11:00 AM',
            priority: 'Urgent',
            tag: 'Scheduled',
          },
        ],
      },
      {
        title: '📈 Published & Analytics Tracked',
        cards: [
          {
            title: 'Behind the scenes build video (+2.4k views)',
            priority: 'Low',
            tag: 'Published',
          },
        ],
      },
    ],
  },

  // --- CORE & TEAM WORKFLOW TEMPLATES (ENHANCED) ---
  {
    id: 'kanban-workflow',
    title: 'Kanban Workflow',
    category: 'Productivity',
    description: 'A classic 4-stage continuous delivery board for agile task management and workflow optimization.',
    author: 'Offlo Team',
    badge: 'Essential',
    bg: 'linear-gradient(135deg, #0b5c82 0%, #0d5475 45%, #083c54 100%)',
    uses: '185k uses',
    isPopular: true,
    rolePreset: 'All Teams, Solo Workers',
    setupTime: 'Instant (10s)',
    complexity: 'Beginner',
    automations: [
      {
        id: 'auto-kanban-done',
        name: '✅ Move to Done -> Mark Due Complete',
        triggerDescription: 'When card dragged to Done list',
        actionDescription: 'Automatically check off due date and mark card 100% finished',
        type: 'card_movement',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: 'Backlog',
        cards: [
          { title: 'Research customer feature requests', priority: 'Medium', tag: 'Product' },
          { title: 'Audit accessibility contrast standards', priority: 'Low', tag: 'UI/UX' },
          { title: 'Optimize bundle size', priority: 'High', tag: 'Eng' },
        ],
      },
      {
        title: 'To Do',
        cards: [
          { title: 'Implement OAuth SSO provider', priority: 'Urgent', tag: 'Auth' },
          { title: 'Draft Q3 platform milestone plan', priority: 'Medium', tag: 'Planning' },
        ],
      },
      {
        title: 'In Progress',
        cards: [
          { title: 'Fix mobile viewport horizontal clipping', priority: 'High', tag: 'Bug' },
          { title: 'Revamp notifications inbox delivery', priority: 'Medium', tag: 'Feature' },
        ],
      },
      {
        title: 'Review & QA',
        cards: [
          { title: 'Peer review authentication token renewal PR', priority: 'Urgent', tag: 'Review' },
        ],
      },
      {
        title: 'Done',
        cards: [
          { title: 'Setup production deployment pipeline', priority: 'Medium', tag: 'DevOps' },
          { title: 'Launch dark mode UI theme', priority: 'Medium', tag: 'Design' },
        ],
      },
    ],
  },
  {
    id: 'agile-sprint-scrum',
    title: 'Scrum Sprint Board',
    category: 'Engineering',
    description: 'Plan, track, and ship 2-week agile sprints with backlog estimation and retrospective checklists.',
    author: 'Jira & Offlo',
    badge: 'Agile',
    bg: 'linear-gradient(135deg, #0052cc 0%, #172b4d 100%)',
    uses: '210k uses',
    isPopular: true,
    rolePreset: 'Software Teams, Scrum Masters',
    setupTime: '30s',
    complexity: 'Advanced',
    automations: [
      {
        id: 'auto-scrum-pr-move',
        name: '🔀 Auto-Move PR to Code Review',
        triggerDescription: 'When card checklist reaches PR stage',
        actionDescription: 'Move card to Code Review and notify reviewers',
        type: 'card_movement',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: 'Sprint Backlog',
        cards: [
          { title: 'Story: User preferences sync across devices', priority: 'High', tag: 'Story' },
          { title: 'Tech Debt: Migrate state store to immutable updates', priority: 'Medium', tag: 'TechDebt' },
        ],
      },
      {
        title: 'In Progress (Dev)',
        cards: [
          { title: 'API rate limiting headers and retry backoff', priority: 'Urgent', tag: 'Backend' },
          { title: 'GraphQL query caching layer', priority: 'High', tag: 'API' },
        ],
      },
      {
        title: 'Code Review (PR)',
        cards: [
          { title: 'PR #108: Multi-view Split Screen workspace', priority: 'High', tag: 'Review' },
          { title: 'PR #109: Touch-friendly Kanban list reordering', priority: 'Medium', tag: 'Review' },
        ],
      },
      {
        title: 'Testing & QA',
        cards: [
          { title: 'Cross-browser automated Cypress suite verification', priority: 'High', tag: 'QA' },
        ],
      },
      {
        title: 'Ready for Release',
        cards: [
          { title: 'v2.4.0 Changelog and documentation update', priority: 'Medium', tag: 'Release' },
        ],
      },
    ],
  },
  {
    id: 'bug-tracker',
    title: 'Bug & Defect Tracking',
    category: 'Engineering',
    description: 'Track software defects, triage priority issues, reproduce logs, and monitor bug resolution pipelines.',
    author: 'Engineering Guild',
    badge: 'DevOps',
    bg: 'linear-gradient(135deg, #0747a6 0%, #00b8d9 100%)',
    uses: '95k uses',
    isPopular: true,
    rolePreset: 'QA Engineers, Developers',
    setupTime: '20s',
    complexity: 'Intermediate',
    automations: [
      {
        id: 'auto-p1-urgent',
        name: '🚨 Auto-Escalate P1/Critical Bugs',
        triggerDescription: 'When card title contains [P1] or [Critical]',
        actionDescription: 'Set priority to Urgent and alert on-call lead',
        type: 'overdue_escalation',
        enabledByDefault: true,
      },
    ],
    lists: [
      {
        title: 'Reported / Triage',
        cards: [
          { title: '[P1] Token expiration causes silent unauthenticated retry loop', priority: 'Urgent', tag: 'P1' },
          { title: '[P2] Avatar tooltip flickering on hover', priority: 'Medium', tag: 'P2' },
        ],
      },
      {
        title: 'Confirmed & Investigating',
        cards: [
          { title: 'Memory leak detected during long-running background tasks', priority: 'High', tag: 'Bug' },
          { title: 'Calendar timezone offset off by 1 hour', priority: 'Medium', tag: 'Bug' },
        ],
      },
      {
        title: 'In Fix',
        cards: [
          { title: 'Patch date-fns timezone formatter', priority: 'High', tag: 'Fixing' },
          { title: 'Graceful offline fallback banner', priority: 'Low', tag: 'UI' },
        ],
      },
      {
        title: 'Verified in Staging',
        cards: [
          { title: 'Fix dragging over empty list boundary', priority: 'Medium', tag: 'Verified' },
        ],
      },
      {
        title: 'Resolved & Closed',
        cards: [
          { title: 'Fix mobile drawer backdrop tap dismiss', priority: 'Medium', tag: 'Closed' },
        ],
      },
    ],
  },
  {
    id: 'ui-ux-design-sprint',
    title: 'Design System & UI Sprint',
    category: 'Design',
    description: 'Manage Figma design tokens, user experience wireframes, prototyping sprints, and design handoffs.',
    author: 'Offlo Design',
    badge: 'Design',
    bg: 'linear-gradient(135deg, #6554c0 0%, #ff5630 100%)',
    uses: '74k uses',
    isPopular: true,
    rolePreset: 'Product Designers, UI/UX Engineers',
    setupTime: '20s',
    complexity: 'Intermediate',
    lists: [
      {
        title: 'Inspiration & Moodboard',
        cards: [
          { title: 'Collect dark-mode navigation patterns from linear.app', priority: 'Medium', tag: 'Inspo' },
          { title: 'Evaluate typographic scale hierarchy', priority: 'Low', tag: 'Type' },
        ],
      },
      {
        title: 'Wireframes & Lo-Fi',
        cards: [
          { title: 'Mobile slide-down workspace drawer prototypes', priority: 'High', tag: 'UX' },
          { title: 'Floating bottom dock compact breakpoints', priority: 'Medium', tag: 'Wireframe' },
        ],
      },
      {
        title: 'Hi-Fi Design (Figma)',
        cards: [
          { title: 'Color tokens for high-contrast accessibility AA', priority: 'Urgent', tag: 'Figma' },
          { title: 'Illustrative empty state vector graphics', priority: 'Low', tag: 'Assets' },
        ],
      },
      {
        title: 'Ready for Engineering',
        cards: [
          { title: 'Design specs for Card Detail Modal split tabs', priority: 'High', tag: 'Handoff' },
        ],
      },
      {
        title: 'Shipped to Production',
        cards: [
          { title: 'Custom Lucide vector icon badge library', priority: 'Medium', tag: 'Live' },
        ],
      },
    ],
  },
  {
    id: 'company-okrs-goals',
    title: 'Company Goals & OKRs',
    category: 'Operations',
    description: 'Align cross-functional initiatives with quarterly Objectives and Key Results tracking.',
    author: 'Executive Staff',
    badge: 'Strategic',
    bg: 'linear-gradient(135deg, #403294 0%, #0052cc 100%)',
    uses: '88k uses',
    isPopular: true,
    rolePreset: 'Executives, Operations, Strategy',
    setupTime: '30s',
    complexity: 'Intermediate',
    lists: [
      {
        title: 'Company Objectives (Q3)',
        cards: [
          { title: 'Obj 1: Deliver world-class collaboration experience', priority: 'Urgent', tag: 'Objective' },
          { title: 'Obj 2: Reduce client-side bundle size by 35%', priority: 'High', tag: 'Objective' },
        ],
      },
      {
        title: 'Key Results: On Track (Green)',
        cards: [
          { title: 'KR 1.1: 99.9% uptime on real-time board updates', priority: 'High', tag: 'KR' },
          { title: 'KR 2.1: Initial load time under 800ms globally', priority: 'Medium', tag: 'KR' },
        ],
      },
      {
        title: 'Key Results: Needs Attention (Yellow)',
        cards: [
          { title: 'KR 1.2: Increase daily active team workspace retention to 65%', priority: 'Urgent', tag: 'Attention' },
        ],
      },
      {
        title: 'Key Results: At Risk (Red)',
        cards: [
          { title: 'KR 3.1: Enterprise SOC2 compliance audit documentation', priority: 'Urgent', tag: 'AtRisk' },
        ],
      },
      {
        title: 'Achieved & Celebrated',
        cards: [
          { title: 'KR 0.1: Migrate 10,000 users with zero downtime', priority: 'Medium', tag: 'Won' },
        ],
      },
    ],
  },
  {
    id: 'remote-team-hub',
    title: 'Remote Team Hub & Onboarding',
    category: 'Remote Work',
    description: 'Central wiki and onboarding hub for remote-first teams: team directory, tools, norms, and culture.',
    author: 'Remote Culture',
    badge: 'Culture',
    bg: 'linear-gradient(135deg, #00b8d9 0%, #0052cc 100%)',
    uses: '115k uses',
    isPopular: true,
    rolePreset: 'People Ops, HR, Remote Teams',
    setupTime: '20s',
    complexity: 'Beginner',
    lists: [
      {
        title: 'Welcome & Essential Links',
        cards: [
          { title: 'Company handbook & asynchronous communication norms', priority: 'High', tag: 'Wiki' },
          { title: 'Standard working hours and timezone calculator', priority: 'Low', tag: 'Info' },
        ],
      },
      {
        title: 'Hardware & Software Setup',
        cards: [
          { title: 'Request 1Password team vault invitation', priority: 'Urgent', tag: 'Security' },
          { title: 'Configure GitHub SSO with GPG signing key', priority: 'High', tag: 'DevSetup' },
        ],
      },
      {
        title: 'First 30 Days Milestones',
        cards: [
          { title: '1-on-1 coffee chat with peer buddy', priority: 'Medium', tag: 'Culture' },
          { title: 'Ship first small bug fix to production', priority: 'High', tag: 'FirstWin' },
        ],
      },
      {
        title: 'Watercooler & Fun',
        cards: [
          { title: 'Friday virtual board games channel', priority: 'Low', tag: 'Fun' },
          { title: 'Post pet pictures in #pets-of-offlo', priority: 'Low', tag: 'Pets' },
        ],
      },
    ],
  },
  {
    id: 'customer-onboarding-pipeline',
    title: 'Client & Customer Onboarding',
    category: 'Operations',
    description: 'Standardized client onboarding pipeline from sales handoff to kickoff meeting and launch signoff.',
    author: 'Customer Success',
    badge: 'CSM',
    bg: 'linear-gradient(135deg, #0e86d4 0%, #055c9d 100%)',
    uses: '51k uses',
    isPopular: false,
    rolePreset: 'Customer Success, Account Managers',
    setupTime: '25s',
    complexity: 'Intermediate',
    lists: [
      {
        title: 'New Signups (Pending Handoff)',
        cards: [
          { title: 'Acme Corp enterprise package onboarding', priority: 'Urgent', tag: 'NewClient' },
          { title: 'Globex International security review questionnaire', priority: 'High', tag: 'Compliance' },
        ],
      },
      {
        title: 'Kickoff Call Scheduled',
        cards: [
          { title: 'Prepare custom integration architecture presentation', priority: 'Medium', tag: 'Kickoff' },
        ],
      },
      {
        title: 'Implementation & Configuration',
        cards: [
          { title: 'Configure automated email alerts and Slack webhook', priority: 'High', tag: 'Setup' },
          { title: 'Import existing team projects and cards', priority: 'Medium', tag: 'Data' },
        ],
      },
      {
        title: 'Client Training & Q&A',
        cards: [
          { title: 'Host 45-min live walkthrough with team leads', priority: 'High', tag: 'Training' },
        ],
      },
      {
        title: 'Successfully Launched',
        cards: [
          { title: 'SaaS Startup Inc: 120 team seats active', priority: 'Medium', tag: 'Live' },
        ],
      },
    ],
  },
];
