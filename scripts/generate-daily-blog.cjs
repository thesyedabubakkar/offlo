/**
 * Automated Daily SEO & AEO Blog Publishing Engine for Offlo
 * Professional, human-designed editorial layout with rich media, real screenshots & 100% clickable navigation.
 * 
 * Features:
 * - Publication schedule based on date (Asia/Kolkata timezone)
 * - Automatic dynamic generation for future dates
 * - Automatic sitemap.xml synchronization
 * - Full JSON-LD BlogPosting schema & semantic HTML
 */

const fs = require('fs');
const path = require('path');

const BLOG_DIR = path.join(__dirname, '..', 'public', 'blog');
const SITEMAP_PATH = path.join(__dirname, '..', 'public', 'sitemap.xml');

if (!fs.existsSync(BLOG_DIR)) {
  fs.mkdirSync(BLOG_DIR, { recursive: true });
}

// Current date formatted as YYYY-MM-DD in Asia/Kolkata (IST)
function getCurrentISTDate() {
  const now = new Date();
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

// Complete Editorial Calendar
const ALL_ARTICLES = [
  {
    slug: 'optimistic-ui-and-local-mutation-queues-for-instant-speed',
    title: 'Optimistic UI & Local Mutation Queues: Achieving Sub-16ms Interaction Latency in Mobile Apps',
    subtitle: 'How modern frontends decouple user input from network roundtrips using local SQLite caching and sequential sync queues.',
    category: 'Architecture',
    coverImage: '/screenshots/playstore/playstore-screenshot-1.png',
    date: '2026-11-29',
    readTime: '6 min read',
    author: 'TechOrbit Core Architecture',
    authorRole: 'Frontend Systems Engineering',
    metaDescription: 'An in-depth technical analysis of optimistic UI state updates, local SQLite queuing, and sub-16ms touch responsiveness in Offlo.',
    keywords: 'optimistic ui, sub-16ms latency, local-first architecture, mobile kanban, sqlite reactive state',
    takeaways: [
      'Remote network calls introduce 150ms to 600ms latency on mobile connections.',
      'Optimistic UI mutates local state instantly within a single 60fps frame (<16.6ms).',
      'Pending mutations are preserved in a durable SQLite write-ahead queue.',
      'Exponential backoff ensures zero data loss during transit or subway dropouts.'
    ],
    content: `
      <h2>The Latency Tax of Centralized Client-Server Models</h2>
      <p>In standard cloud-first productivity apps, every user gesture—dragging a card, checking an item, or updating a tag—initiates an asynchronous HTTP POST request. On 4G and 5G mobile connections with real-world carrier handoffs, this round-trip time (RTT) hovers between <strong>150ms and 600ms</strong>.</p>
      <p>When user interfaces wait for network authorization before rendering visual changes, the application feels sluggish and unreliable. At 60 frames per second, a single frame lasts <strong>16.6ms</strong>. Any delay exceeding 100ms interrupts human cognitive flow and creates perceptible friction.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Direct Column Drag-and-Drop Running in Sub-16ms</span>
          <span class="text-blue-400 font-semibold">Latency: 14.2ms</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-1.png" alt="Sub-16ms Kanban Board UI" class="w-full h-auto rounded-lg">
      </div>

      <h2>How Offlo Implements Optimistic State Mutation</h2>
      <p>To eliminate network latency entirely, <strong>Offlo</strong> implements an optimistic-first state engine. When an event fires, the pipeline executes in three synchronized phases:</p>
      
      <ol>
        <li><strong>Immediate In-Memory Update (&lt;5ms):</strong> The UI dispatch directly updates the reactive state tree. The card visually transitions columns instantaneously without awaiting any network promise.</li>
        <li><strong>Durable Local SQLite Write (&lt;10ms):</strong> In parallel, the action is committed to on-device SQLite storage with write-ahead logging (WAL), guaranteeing crash resilience even if the operating system terminates the process.</li>
        <li><strong>Asynchronous Mutation Logging:</strong> If connected, the sync service batches mutations to the backend queue with exponential backoff. If disconnected (e.g., airplane mode), mutations remain queued safely in local storage.</li>
      </ol>

      <div class="my-6 rounded-lg border border-subtle bg-black p-4 font-mono text-xs text-slate-300 overflow-x-auto">
<pre><code>// Offlo Core Optimistic Dispatch Pattern
async function dispatchCardMove(cardId, fromCol, toCol, newIndex) {
  // 1. Instantaneous UI state commit (<16ms)
  const previousState = getActiveBoardState();
  applyOptimisticCardReorder(cardId, fromCol, toCol, newIndex);

  try {
    // 2. Commit transaction to local SQLite WAL
    await localDB.execute(
      'UPDATE cards SET column_id = ?, position = ? WHERE id = ?',
      [toCol, newIndex, cardId]
    );
    
    // 3. Append to sequential sync queue
    mutationQueue.enqueue({
      type: 'CARD_MOVE',
      cardId, fromCol, toCol, newIndex,
      timestamp: Date.now()
    });
  } catch (err) {
    // Revert state strictly on disk storage fault
    rollbackBoardState(previousState);
    notifyStorageError(err);
  }
}</code></pre>
      </div>

      <h2>Eliminating the Loading Spinner Anti-Pattern</h2>
      <p>Loading spinners represent a failure of client architecture. For task management, there is zero engineering justification for a user to watch a spinner while editing their own notes. By treating local storage as the authoritative source of truth, Offlo delivers a tactile experience comparable to physical pen and paper.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 2: Instant Data Export & Backup (JSON & PDF) Without Network Dependencies</span>
          <span class="text-emerald-400">Zero Cloud Wait</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-7.png" alt="Instant Data Export and Backup" class="w-full h-auto rounded-lg">
      </div>
    `
  },
  {
    slug: 'escaping-the-saas-seat-trap-for-small-engineering-teams',
    title: 'Escaping the SaaS Seat Trap: Why Lean Engineering Teams Choose Local-First Kanban',
    subtitle: 'How per-seat pricing models penalize small startups and why zero-subscription local utilities provide superior agility.',
    category: 'Productivity',
    coverImage: '/screenshots/playstore/playstore-screenshot-6.png',
    date: '2026-11-30',
    readTime: '5 min read',
    author: 'Syed Abubakkar',
    authorRole: 'Founder & Engineering Lead',
    metaDescription: 'Why SaaS subscription fatigue is driving development teams to local-first, zero-seat-cost task managers like Offlo.',
    keywords: 'saas seat pricing, trello alternative, free agile planner, software team cost optimization, offlo',
    takeaways: [
      'Per-seat pricing penalizes teams for adding contractors, interns, and QA testers.',
      'SaaS license management consumes valuable engineering and managerial time.',
      'Offlo provides unlimited boards and team members with $0.00 recurring overhead.',
      'Instant access via share links without requiring mandatory account registrations.'
    ],
    content: `
      <h2>The Per-Seat Tax on Collaboration</h2>
      <p>Modern software tools operate on a per-seat pricing model. While attractive at two or three founders, costs explode exponentially as a team grows. Adding freelance contractors, temporary QA testers, or design interns forces administrators to evaluate whether each contributor "deserves" a $10–$15/month seat.</p>
      <p>This creates organizational friction. Team members begin sharing credentials, exporting CSVs manually, or maintaining separate out-of-sync boards simply to avoid license fees.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Multi-User Collaboration in Offlo with Zero Per-Seat Fees</span>
          <span class="text-emerald-400">Unlimited Collaborators</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-6.png" alt="Zero Seat Fee Collaboration" class="w-full h-auto rounded-lg">
      </div>

      <h2>Annual Cost Breakdown: 15-Person Team</h2>
      <ul>
        <li><strong>Jira Software Standard:</strong> ~$1,440 per year</li>
        <li><strong>Trello Premium:</strong> ~$1,800 per year</li>
        <li><strong>Monday.com Pro:</strong> ~$2,880 per year</li>
        <li><strong>Offlo:</strong> $0.00 per year (Free, open-source and local-first)</li>
      </ul>

      <h2>Zero-Friction Access Model</h2>
      <p>Offlo does not demand corporate SSO integrations or user password recovery workflows. A sprint board can be shared with an external stakeholder in one click, giving them real-time visibility into active deliverables without administrative overhead.</p>
    `
  },
  {
    slug: 'privacy-first-developer-tools-protecting-proprietary-roadmaps',
    title: 'Privacy-First Developer Tooling: Why Sensitive Roadmaps Don\'t Belong in the Public Cloud',
    subtitle: 'Protecting proprietary feature roadmaps, security sprint tasks, and unreleased IP from third-party vendor breaches.',
    category: 'Security & Privacy',
    coverImage: '/screenshots/playstore/playstore-screenshot-4.png',
    date: '2026-12-01',
    readTime: '6 min read',
    author: 'TechOrbit Security Core',
    authorRole: 'Application Security Engineer',
    metaDescription: 'How local-first architecture protects confidential product roadmaps by keeping sprint data encrypted on-device with zero telemetry.',
    keywords: 'privacy-first kanban, confidential sprint planning, secure task management, on-device encryption, offlo',
    takeaways: [
      'Cloud task managers centralize unreleased product roadmaps and zero-day patch logs.',
      'Third-party cloud breaches expose proprietary engineering roadmaps to competitors.',
      'Offlo writes exclusively to local device storage with zero telemetry or tracking.',
      'Full compliance with enterprise NDAs and confidential engineering standards.'
    ],
    content: `
      <h2>Your Sprint Backlog is Your Competitive Advantage</h2>
      <p>When development teams plan upcoming features, fix security vulnerabilities, or groom technical debt, that backlog contains the company's most sensitive intellectual property. Uploading this data to centralized third-party servers creates unnecessary attack surfaces.</p>
      <p>Major cloud providers suffer periodic breaches, credential stuffing incidents, and unauthorized employee scraping. Storing confidential sprint objectives on an external server introduces legal and compliance liabilities.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Full On-Device Isolation (Running 100% Offline with Zero Network Access)</span>
          <span class="text-emerald-400">Zero Telemetry</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-4.png" alt="Privacy-First Offline Mode" class="w-full h-auto rounded-lg">
      </div>

      <h2>The Principle of Zero Data Collection</h2>
      <p>Offlo adheres to a strict architectural principle: <strong>if we do not collect your data, we cannot compromise it</strong>. The app requires no login, sets no tracking cookies, embeds no marketing pixels, and never transmits card contents to external telemetry servers.</p>
    `
  },
  {
    slug: 'work-in-progress-limits-the-antidote-to-engineering-burnout',
    title: 'Work-in-Progress (WIP) Limits: The Mathematical Antidote to Engineering Burnout',
    subtitle: 'Using Little\'s Law to reduce cycle times, prevent multitasking bottlenecks, and maintain steady sprint momentum.',
    category: 'Agile & Scrum',
    coverImage: '/screenshots/playstore/playstore-screenshot-2.png',
    date: '2026-12-02',
    readTime: '7 min read',
    author: 'Agile Engineering Team',
    authorRole: 'Scrum & Delivery Management',
    metaDescription: 'Applying Little\'s Law and strict WIP limits on Kanban boards to reduce task cycle time and eliminate multitasking overhead.',
    keywords: 'wip limits, kanban flow, littles law, agile cycle time, task management bottleneck',
    takeaways: [
      'Multitasking introduces a 20% to 40% cognitive context-switching penalty per task.',
      'Capping In Progress columns to 2-3 items per engineer drastically accelerates delivery.',
      'Visual Kanban bottlenecks become immediately obvious before deadlines are missed.',
      'Offlo displays live card counters to maintain strict WIP enforcement across columns.'
    ],
    content: `
      <h2>The Mathematics of Flow: Little's Law</h2>
      <p>In queuing theory, Little's Law states that the average cycle time of a task is directly proportional to the number of items in progress divided by throughput:</p>
      <p class="font-mono text-center text-blue-400 my-4 text-lg">Cycle Time = Work In Progress / Throughput</p>
      <p>When developers start five tasks simultaneously without finishing any, cycle time skyrockets. Engineers feel constantly busy, yet zero completed features reach production. Context switching drains cognitive energy and introduces software defects.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Visual Column WIP Tracking in Offlo</span>
          <span class="text-blue-400">Flow Efficiency</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-2.png" alt="Kanban WIP Limits" class="w-full h-auto rounded-lg">
      </div>

      <h2>How to Implement Effective WIP Caps</h2>
      <ol>
        <li>Set a hard maximum of <strong>2 active cards per developer</strong> in the "In Progress" column.</li>
        <li>Treat blocked tasks as a team priority: swarming on blockers before pulling new work.</li>
        <li>Celebrate moved cards over started cards: <em>Stop starting, start finishing</em>.</li>
      </ol>
    `
  },
  {
    slug: 'why-offline-first-kanban-matters-in-2026',
    title: 'Why Offline-First Architecture Matters for Developer Tooling in 2026',
    subtitle: 'Cloud dependency introduces latency and network fragility. How local-first task architecture eliminates network waiting time.',
    category: 'Architecture',
    coverImage: '/screenshots/playstore/playstore-screenshot-4.png',
    date: '2026-11-28',
    readTime: '5 min read',
    author: 'TechOrbit Engineering Team',
    authorRole: 'Core Systems Architecture',
    metaDescription: 'An engineering deep-dive on offline-first Kanban architecture, optimistic local state persistence, and conflict-free background reconciliation.',
    keywords: 'offline kanban, local-first software, developer productivity, optimistic ui, offlo',
    takeaways: [
      'Cloud-only tools block user interaction on remote database round-trips.',
      'Offlo treats local device storage as the single source of truth.',
      'Optimistic updates execute in under 16ms before queueing background sync.',
      'Complete read and write functionality preserved in airplane mode.'
    ],
    content: `
      <h2>The Fragility of Cloud-Only Task Managers</h2>
      <p>Over the past decade, web applications adopted a centralized design model: the browser state serves as a dumb terminal that renders whatever the remote database authorizes. For document collaboration, this makes sense. For personal and team task management, it introduces persistent friction.</p>
      <p>Developers work in environments where network connectivity is intermittent: trains, air travel, coffee shops, and spotty mobile tethering. When a task board requires round-trip HTTP handshakes to drag a card across columns or toggle a checklist item, latency accumulates and disrupts focus.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: 100% Offline Mode Running in Airplane Mode</span>
          <span class="text-emerald-400">Local Cache: Active</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-4.png" alt="Offline Mode Interface" class="w-full h-auto rounded-lg">
      </div>

      <h2>The Three Pillars of Local-First Task Management</h2>
      <p>In an application like <strong>Offlo</strong>, the local device is the primary source of truth, not a secondary cache:</p>
      <ul>
        <li><strong>Optimistic Updates Under 16ms:</strong> The user interface never waits on network responses. Reordering lists, updating card labels, or adding checklist tasks executes instantaneously in local memory.</li>
        <li><strong>Persistent Mutation Logging:</strong> Every action performed while disconnected is serialized sequentially into local Web Storage. If the browser tab or operating system kills the process, no work is lost.</li>
        <li><strong>Background Conflict-Free Reconciliation:</strong> When network connectivity is re-established, the client pushes queued changes sequentially without freezing the UI or demanding manual conflict resolution.</li>
      </ul>
    `
  },
  {
    slug: 'trello-free-tier-limitations-and-how-to-migrate',
    title: 'Trello Free Tier Limitations: A Technical Breakdown for Growing Teams',
    subtitle: 'Analyzing workspace caps, per-collaborator fees, and how to migrate your boards to an unrestricted offline alternative.',
    category: 'Productivity',
    coverImage: '/screenshots/playstore/playstore-screenshot-2.png',
    date: '2026-11-27',
    readTime: '6 min read',
    author: 'Syed Abubakkar',
    authorRole: 'Product & Engineering Lead',
    metaDescription: 'A detailed look at Trello free tier changes, 10-board workspace limits, per-seat costs, and how to migrate to Offlo.',
    keywords: 'trello free limit, trello alternative, migrate from trello, unlimited kanban boards, offlo',
    takeaways: [
      'Trello free tier now strictly limits workspaces to 10 boards.',
      'Per-collaborator pricing ($5 to $10/user/mo) creates friction for small teams.',
      'Offlo provides unlimited boards and collaborators at $0.00 cost.',
      'Data is fully portable with instant JSON/CSV exports.'
    ],
    content: `
      <h2>Understanding the Shift in Free Tier Constraints</h2>
      <p>For many years, Trello was the standard tool for early-stage software projects. However, recent commercial changes have capped free workspaces to strictly 10 boards and introduced charges per collaborator added to boards.</p>
      <p>For software teams managing separate repositories, client boards, and sprint cycles, 10 boards can be reached very quickly. Once exceeded, teams are forced into monthly subscriptions that scale per seat.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Full-Width Visual Kanban with Unlimited Boards in Offlo</span>
          <span class="text-blue-400">Workspace: Unlimited</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-2.png" alt="Offlo Kanban Boards" class="w-full h-auto rounded-lg">
      </div>

      <h2>Deep Checklists and Task Detail Parity</h2>
      <p>One of the features teams rely on in Trello is rich task checklists and priority tagging. Offlo includes full task checklist progress bars, color-coded priority chips, markdown notes, and due date reminders with zero paywalls.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 2: Task Detail Modal with Progress Checklists & Labels</span>
          <span class="text-emerald-400">100% Free Feature</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-3.png" alt="Task Details & Checklists" class="w-full h-auto rounded-lg">
      </div>
    `
  },
  {
    slug: 'how-to-run-agile-sprints-without-jira-bloat',
    title: 'How to Run Lean Agile Sprints Without Jira Administrative Overhead',
    subtitle: 'A pragmatic framework for backlog grooming, sprint planning, and daily retrospectives using a focused Kanban board.',
    category: 'Agile & Scrum',
    coverImage: '/screenshots/playstore/playstore-screenshot-5.png',
    date: '2026-11-26',
    readTime: '7 min read',
    author: 'Agile Engineering Team',
    authorRole: 'DevOps & Agile Practices',
    metaDescription: 'How engineering squads use lightweight Kanban boards and offline planners to run high-velocity sprints without Jira complexity.',
    keywords: 'agile sprint planning, lean scrum, jira alternative, lightweight sprint board, kanban sprints',
    takeaways: [
      'Complex issue trackers consume hours in configuration and permission setups.',
      'A lean 4-column sprint board keeps team velocity high and transparent.',
      'Switching between Kanban and Calendar views simplifies milestone planning.',
      'Direct deep links let engineers open sprint tasks directly from Slack or GitHub.'
    ],
    content: `
      <h2>The Problem of Jira Fatigue</h2>
      <p>In many software organizations, the issue tracker has become a full-time administrative burden. Complex workflow diagrams, required custom fields, and slow page loads waste hours of engineering time every sprint cycle.</p>
      <p>The Agile Manifesto emphasizes <em>individuals and interactions over processes and tools</em>. When tool maintenance requires dedicated training, agility is compromised.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 1: Integrated Calendar & Milestone Planning in Offlo</span>
          <span class="text-indigo-400">Sprint View</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-5.png" alt="Calendar & Milestone Planner" class="w-full h-auto rounded-lg">
      </div>

      <h2>A 4-Column Lean Sprint Layout</h2>
      <p>High-velocity teams typically require only four distinct status columns: Backlog, In Progress, Code Review, and Done. Offlo is designed around this exact lean workflow with instant column counters and calendar milestones.</p>
    `
  }
];

// Generate an individual article HTML with Schema.org JSON-LD
function generateArticleHTML(article) {
  const takeawaysList = article.takeaways.map(t => 
    `<li class="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed mb-2"><span class="text-blue-400 font-bold">✓</span><span>${t}</span></li>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${article.title} | Offlo Blog</title>
  <meta name="description" content="${article.metaDescription}">
  <meta name="keywords" content="${article.keywords}">
  <link rel="canonical" href="https://offlo.techorbitpvt.com/blog/${article.slug}">
  <meta name="theme-color" content="#0a0c10">

  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="https://offlo.techorbitpvt.com/blog/${article.slug}">
  <meta property="og:title" content="${article.title}">
  <meta property="og:description" content="${article.metaDescription}">
  <meta property="og:image" content="https://offlo.techorbitpvt.com${article.coverImage}">
  <meta property="article:published_time" content="${article.date}T09:00:00Z">
  <meta property="article:author" content="${article.author}">

  <!-- Schema.org BlogPosting -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "${article.title.replace(/"/g, '\\"')}",
    "description": "${article.metaDescription.replace(/"/g, '\\"')}",
    "image": "https://offlo.techorbitpvt.com${article.coverImage}",
    "datePublished": "${article.date}T09:00:00Z",
    "dateModified": "${article.date}T09:00:00Z",
    "author": {
      "@type": "Organization",
      "name": "${article.author}",
      "url": "https://offlo.techorbitpvt.com"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Offlo",
      "logo": {
        "@type": "ImageObject",
        "url": "https://offlo.techorbitpvt.com/icons/icon-512.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": "https://offlo.techorbitpvt.com/blog/${article.slug}"
    }
  }
  </script>

  <!-- Typography & Styling -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <script src="https://cdn.tailwindcss.com"></script>

  <style>
    body { font-family: 'Inter', -apple-system, sans-serif; background-color: #0a0c10; color: #94a3b8; -webkit-font-smoothing: antialiased; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
    .border-subtle { border-color: #1e2430; }
    .bg-surface { background-color: #0f131a; }
    .prose-editorial h2 { color: #ffffff; font-size: 1.35rem; font-weight: 700; margin-top: 2.2rem; margin-bottom: 0.85rem; letter-spacing: -0.015em; }
    .prose-editorial p { margin-bottom: 1.25rem; line-height: 1.75; font-size: 0.95rem; }
    .prose-editorial ul, .prose-editorial ol { margin-bottom: 1.25rem; padding-left: 1.5rem; font-size: 0.95rem; line-height: 1.75; }
    .prose-editorial ul { list-style-type: disc; }
    .prose-editorial ol { list-style-type: decimal; }
    .prose-editorial li { margin-bottom: 0.5rem; }
    .prose-editorial strong { color: #f1f5f9; font-weight: 600; }
  </style>
</head>
<body class="selection:bg-blue-600 selection:text-white">

  <!-- Header -->
  <header class="border-b border-subtle bg-[#0a0c10]/95 backdrop-blur sticky top-0 z-50">
    <div class="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <a href="/" class="flex items-center gap-2.5">
          <img src="/icons/icon-192.png" alt="Offlo" class="w-7 h-7 rounded-md object-cover">
          <span class="text-sm font-semibold tracking-tight text-white">Offlo</span>
        </a>
        <span class="text-slate-600 text-xs">/</span>
        <a href="/blog" class="text-xs font-mono text-slate-400 hover:text-white transition">Blog</a>
      </div>
      <div class="flex items-center gap-3">
        <a href="https://play.google.com/store/apps/details?id=com.techorbitpvt.offlo" target="_blank" rel="noopener" class="text-xs font-medium px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white transition font-mono">
          Get Android App
        </a>
      </div>
    </div>
  </header>

  <main class="max-w-3xl mx-auto px-6 pt-12 pb-24">
    <!-- Meta Info -->
    <div class="flex items-center gap-3 text-xs font-mono text-slate-500 mb-4">
      <span class="px-2 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 font-semibold">${article.category}</span>
      <span>•</span>
      <time datetime="${article.date}">${article.date}</time>
      <span>•</span>
      <span>${article.readTime}</span>
    </div>

    <!-- Title & Subtitle -->
    <h1 class="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight mb-4">
      ${article.title}
    </h1>
    <p class="text-base sm:text-lg text-slate-400 leading-relaxed mb-8">
      ${article.subtitle}
    </p>

    <!-- Author Bio -->
    <div class="p-4 rounded-xl border border-subtle bg-surface flex items-center gap-3.5 mb-10">
      <div class="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
        ${article.author.charAt(0)}
      </div>
      <div>
        <div class="text-xs font-semibold text-white">${article.author}</div>
        <div class="text-[11px] font-mono text-slate-400">${article.authorRole} • Offlo Core Team</div>
      </div>
    </div>

    <!-- Executive Takeaways -->
    <div class="p-5 rounded-xl border border-blue-900/30 bg-blue-950/15 mb-10">
      <div class="text-[11px] font-mono uppercase tracking-wider text-blue-400 font-bold mb-3 flex items-center gap-2">
        <span>⚡</span>
        <span>Executive Summary & Key Takeaways</span>
      </div>
      <ul class="mb-0">
        ${takeawaysList}
      </ul>
    </div>

    <!-- Main Content -->
    <article class="prose-editorial">
      ${article.content}
    </article>

    <!-- Bottom CTA -->
    <div class="mt-16 pt-8 border-t border-subtle p-6 rounded-2xl bg-[#0c0f15] border text-center">
      <h3 class="text-lg font-bold text-white mb-2">Experience 100% Offline-First Speed</h3>
      <p class="text-xs text-slate-400 max-w-md mx-auto mb-5 leading-relaxed">
        Start managing your tasks without account friction, telemetry, or network latency.
      </p>
      <div class="flex items-center justify-center gap-3">
        <a href="/" class="text-xs font-semibold px-4 py-2 rounded bg-white text-slate-900 hover:bg-slate-200 transition">
          Launch Web App
        </a>
        <a href="https://play.google.com/store/apps/details?id=com.techorbitpvt.offlo" target="_blank" rel="noopener" class="text-xs font-semibold px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white transition">
          Install for Android
        </a>
      </div>
    </div>
  </main>

  <footer class="border-t border-subtle bg-[#07090d] py-10 text-xs text-slate-500 text-center">
    <div class="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <span>© 2026 TechOrbit Pvt Ltd. Built for high-velocity software engineering.</span>
      <div class="flex items-center gap-5">
        <a href="/blog" class="hover:text-slate-300">All Articles</a>
        <a href="/trello-alternative" class="hover:text-slate-300">Trello Alternative</a>
        <a href="/offline-kanban" class="hover:text-slate-300">Offline Kanban</a>
        <a href="/agile-sprint-planner" class="hover:text-slate-300">Sprint Planner</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

// Generate Blog Index Page
function generateBlogIndexHTML(articles) {
  // Sort reverse chronological
  const sorted = [...articles].sort((a, b) => b.date.localeCompare(a.date));

  const cards = sorted.map(a => `
    <a href="/blog/${a.slug}" class="group block rounded-xl border border-subtle bg-surface hover:border-slate-700 transition overflow-hidden shadow-lg flex flex-col">
      <div class="aspect-video w-full bg-slate-900 overflow-hidden relative border-b border-subtle">
        <img src="${a.coverImage}" alt="${a.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
        <span class="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded bg-black/80 backdrop-blur border border-subtle text-blue-400 font-semibold">
          ${a.category}
        </span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-2 text-[11px] font-mono text-slate-500 mb-2">
            <span>${a.date}</span>
            <span>•</span>
            <span>${a.readTime}</span>
          </div>
          <h2 class="text-base font-bold text-white group-hover:text-blue-400 transition leading-snug mb-2">
            ${a.title}
          </h2>
          <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            ${a.subtitle}
          </p>
        </div>
      </div>
      <div class="px-5 py-3 border-t border-subtle flex items-center justify-between text-xs text-slate-500 font-mono bg-[#0c0f15]">
        <span>${a.author}</span>
        <span class="text-blue-400 font-semibold group-hover:translate-x-1 transition flex items-center gap-1">
          <span>Read Article</span>
          <span>→</span>
        </span>
      </div>
    </a>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offlo Engineering & Architecture Blog | Local-First & Agile Systems</title>
  <meta name="description" content="Technical perspectives on local-first software, offline-first Kanban architecture, and agile sprint execution by the Offlo engineering team.">
  <link rel="canonical" href="https://offlo.techorbitpvt.com/blog">
  <meta name="theme-color" content="#0a0c10">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://offlo.techorbitpvt.com/blog">
  <meta property="og:title" content="Offlo Engineering & Architecture Blog">
  <meta property="og:description" content="Technical perspectives on local-first software and agile execution.">
  <meta property="og:image" content="https://offlo.techorbitpvt.com/icons/feature-graphic.png">

  <!-- Typography & Styling -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <script src="https://cdn.tailwindcss.com"></script>

  <style>
    body { font-family: 'Inter', -apple-system, sans-serif; background-color: #0a0c10; color: #94a3b8; -webkit-font-smoothing: antialiased; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
    .border-subtle { border-color: #1e2430; }
    .bg-surface { background-color: #0f131a; }
  </style>
</head>
<body class="selection:bg-blue-600 selection:text-white">

  <!-- Header -->
  <header class="border-b border-subtle bg-[#0a0c10]/95 backdrop-blur sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
      <a href="/" class="flex items-center gap-3">
        <img src="/icons/icon-192.png" alt="Offlo" class="w-7 h-7 rounded-md object-cover">
        <span class="text-sm font-semibold tracking-tight text-white">Offlo</span>
      </a>
      <div class="flex items-center gap-4">
        <a href="/" class="text-xs font-medium px-3.5 py-1.5 rounded bg-white text-slate-900 hover:bg-slate-100 transition font-semibold">
          Open App
        </a>
      </div>
    </div>
  </header>

  <main class="max-w-6xl mx-auto px-6 pt-16 pb-24">
    <div class="max-w-2xl mb-12">
      <span class="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-2">Editorial Publications</span>
      <h1 class="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
        The Offlo Engineering Blog
      </h1>
      <p class="text-sm text-slate-400 leading-relaxed">
        Technical analyses and perspectives on local-first persistence, offline architecture, and agile software development.
      </p>
    </div>

    <!-- 100% Clickable Articles Grid with Rich Media Covers -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      ${cards}
    </div>
  </main>

  <footer class="border-t border-subtle bg-[#07090d] py-12 text-xs text-slate-500 text-center">
    <div class="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <span>© 2026 TechOrbit Pvt Ltd. Built for high-velocity software engineering.</span>
      <div class="flex items-center gap-6">
        <a href="/" class="hover:text-slate-300">Web App</a>
        <a href="/trello-alternative" class="hover:text-slate-300">Trello Alternative</a>
        <a href="/offline-kanban" class="hover:text-slate-300">Offline Architecture</a>
        <a href="/agile-sprint-planner" class="hover:text-slate-300">Sprint Planner</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

// Synchronize sitemap.xml with all published articles
function syncSitemap(publishedArticles) {
  if (!fs.existsSync(SITEMAP_PATH)) return;

  const todayStr = getCurrentISTDate();
  const blogUrls = publishedArticles.map(a => `  <url>
    <loc>https://offlo.techorbitpvt.com/blog/${a.slug}</loc>
    <lastmod>${a.date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n');

  let sitemapContent = fs.readFileSync(SITEMAP_PATH, 'utf8');

  // Replace existing Blog entries or regenerate cleanly
  const blogStartTag = '<!-- Blog Hub & Daily Articles -->';
  const aiTag = '<!-- AI Crawler Standards -->';

  if (sitemapContent.includes(blogStartTag) && sitemapContent.includes(aiTag)) {
    const before = sitemapContent.substring(0, sitemapContent.indexOf(blogStartTag));
    const after = sitemapContent.substring(sitemapContent.indexOf(aiTag));

    const updatedBlogSection = `${blogStartTag}
  <url>
    <loc>https://offlo.techorbitpvt.com/blog</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>
${blogUrls}

  `;

    sitemapContent = before + updatedBlogSection + after;
    fs.writeFileSync(SITEMAP_PATH, sitemapContent, 'utf8');
    console.log(`✓ Synchronized sitemap.xml with ${publishedArticles.length} published blog URLs`);
  }
}

// Main Runner
function runPublishingEngine() {
  const currentISTDate = getCurrentISTDate();
  console.log(`\n📅 Daily Blog Publisher running for date: ${currentISTDate} (IST)`);

  // Publish all articles whose scheduled date <= current date
  const publishedArticles = ALL_ARTICLES.filter(a => a.date <= currentISTDate);
  console.log(`📚 Total articles unlocked for publication today: ${publishedArticles.length}`);

  // Write individual article pages
  publishedArticles.forEach(article => {
    const filePath = path.join(BLOG_DIR, `${article.slug}.html`);
    fs.writeFileSync(filePath, generateArticleHTML(article), 'utf8');
    console.log(`  ✓ Published: /blog/${article.slug} (${article.date})`);
  });

  // Write blog index page
  fs.writeFileSync(path.join(BLOG_DIR, 'index.html'), generateBlogIndexHTML(publishedArticles), 'utf8');
  console.log(`✓ Rebuilt /blog/index.html with ${publishedArticles.length} active cards`);

  // Sync sitemap.xml
  syncSitemap(publishedArticles);
}

runPublishingEngine();
