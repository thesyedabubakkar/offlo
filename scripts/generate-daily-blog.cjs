/**
 * Automated Daily SEO & AEO Blog Publishing Engine for Offlo
 * Professional, human-designed editorial layout with rich media, real screenshots & 100% clickable navigation.
 */

const fs = require('fs');
const path = require('path');

const BLOG_DIR = path.join(__dirname, '..', 'public', 'blog');

if (!fs.existsSync(BLOG_DIR)) {
  fs.mkdirSync(BLOG_DIR, { recursive: true });
}

const ARTICLES = [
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

      <h2>The Local Mutation Queue Structure</h2>
      <p>Here is an overview of how mutations are formatted in local device memory before being pushed to the cloud:</p>
      
      <div class="my-6 rounded-lg border border-subtle bg-black p-4 font-mono text-xs text-slate-300 overflow-x-auto">
<pre><code>interface OfflineMutationLog {
  id: string;               // UUID v4
  timestamp: number;        // Epoch timestamp
  action: 'CARD_MOVE' | 'CARD_UPDATE' | 'CHECKLIST_TOGGLE';
  boardId: string;
  payload: {
    cardId: string;
    fromColumn: string;
    toColumn: string;
    newIndex: number;
  };
  synced: boolean;
}</code></pre>
      </div>

      <h2>Speed as an Engineering Standard</h2>
      <p>Beyond functioning without internet, local-first architecture produces an application that feels physical. Eliminating loading spinners and network delay results in a tool that respects developer attention.</p>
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

      <h2>Comparing Total Cost of Ownership</h2>
      <p>For an engineering team with 10 collaborators:</p>
      <ul>
        <li><strong>Trello Standard:</strong> $5 per user per month ($600 annually)</li>
        <li><strong>Trello Premium:</strong> $10 per user per month ($1,200 annually)</li>
        <li><strong>Offlo:</strong> Free ($0.00) with unlimited boards and collaborators</li>
      </ul>

      <h2>Deep Checklists and Task Detail Parity</h2>
      <p>One of the features teams rely on in Trello is rich task checklists and priority tagging. Offlo includes full task checklist progress bars, color-coded priority chips (Urgent, High, Normal, Bug, Feature), markdown notes, and due date alarm reminders with zero paywalls.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 2: Task Detail Modal with Progress Checklists & Labels</span>
          <span class="text-emerald-400">100% Free Feature</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-3.png" alt="Task Details & Checklists" class="w-full h-auto rounded-lg">
      </div>

      <h2>Data Portability & Migration</h2>
      <p>Offlo uses standard JSON schemas for board data. Setting up a new workspace requires no configuration: create your columns, set priority labels, and share an invite link that opens directly in your team's browsers or installed Android apps.</p>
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
      <p>High-velocity teams typically require only four distinct status columns:</p>
      <ol>
        <li><strong>Backlog:</strong> Stories and bug reports prioritized for the active cycle.</li>
        <li><strong>In Progress:</strong> Active work with strict work-in-progress (WIP) limits.</li>
        <li><strong>Code Review:</strong> Pull Requests awaiting review from peers.</li>
        <li><strong>Done:</strong> Deployed to production and verified.</li>
      </ol>
      <p>Offlo is designed specifically around this lean workflow: instant card counters, clean priority badges, and an integrated calendar view to monitor delivery dates without administrative bloat.</p>

      <h2>Team Collaboration Without Seat Penalties</h2>
      <p>When you invite developers, designers, or external QA testers to a sprint board, Offlo provides isolated access scoped strictly to that board. Invited members see their assigned tasks and progress without gaining access to other private workspace projects.</p>

      <div class="my-8 rounded-xl border border-subtle bg-surface p-2 overflow-hidden shadow-xl">
        <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Figure 2: Multi-User Collaboration & Granular Permissions</span>
          <span class="text-emerald-400">Unlimited Seats</span>
        </div>
        <img src="/screenshots/playstore/playstore-screenshot-6.png" alt="Team Collaboration in Offlo" class="w-full h-auto rounded-lg">
      </div>
    `
  }
];

function generateArticleHTML(article) {
  const takeawaysList = article.takeaways.map(t => `<li class="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed mb-2"><span class="text-blue-400 font-bold">✓</span><span>${t}</span></li>`).join('\n');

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
    .bg-surface-elevated { background-color: #151a24; }
    .prose h2 { font-size: 1.5rem; font-weight: 700; color: #ffffff; margin-top: 2.5rem; margin-bottom: 1rem; letter-spacing: -0.02em; }
    .prose p { color: #94a3b8; font-size: 1rem; line-height: 1.8; margin-bottom: 1.35rem; }
    .prose ul, .prose ol { color: #94a3b8; margin-bottom: 1.35rem; padding-left: 1.25rem; font-size: 1rem; }
    .prose li { margin-bottom: 0.5rem; line-height: 1.7; }
    .prose strong { color: #ffffff; font-weight: 600; }
    .prose em { color: #cbd5e1; }
  </style>

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "${article.title}",
    "description": "${article.metaDescription}",
    "image": "https://offlo.techorbitpvt.com${article.coverImage}",
    "datePublished": "${article.date}T08:00:00+00:00",
    "dateModified": "${article.date}T08:00:00+00:00",
    "author": { "@type": "Person", "name": "${article.author}" },
    "publisher": { "@type": "Organization", "name": "TechOrbit Pvt Ltd" },
    "mainEntityOfPage": "https://offlo.techorbitpvt.com/blog/${article.slug}"
  }
  </script>
</head>
<body class="selection:bg-blue-600 selection:text-white">

  <!-- Header -->
  <header class="border-b border-subtle bg-[#0a0c10]/95 backdrop-blur sticky top-0 z-50">
    <div class="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
      <a href="/" class="flex items-center gap-3">
        <img src="/icons/icon-192.png" alt="Offlo" class="w-7 h-7 rounded-md object-cover">
        <span class="text-sm font-semibold tracking-tight text-white">Offlo</span>
      </a>
      <div class="flex items-center gap-6">
        <a href="/blog" class="text-xs font-medium text-slate-400 hover:text-white transition flex items-center gap-1">
          <span>←</span>
          <span>Back to Articles</span>
        </a>
        <a href="/" class="text-xs font-medium px-3.5 py-1.5 rounded bg-white text-slate-900 hover:bg-slate-100 transition font-semibold">
          Open App
        </a>
      </div>
    </div>
  </header>

  <main class="max-w-3xl mx-auto px-6 pt-16 pb-24">
    <!-- Meta Pill -->
    <div class="mb-8">
      <div class="flex items-center gap-2 text-xs font-mono text-slate-500 uppercase tracking-wider mb-4">
        <span class="text-blue-400 font-semibold">${article.category}</span>
        <span>•</span>
        <span>${article.readTime}</span>
        <span>•</span>
        <span>${article.date}</span>
      </div>
      <h1 class="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight mb-4">
        ${article.title}
      </h1>
      <p class="text-base sm:text-lg text-slate-400 leading-relaxed mb-6">
        ${article.subtitle}
      </p>

      <!-- Author Card -->
      <div class="flex items-center gap-3 pt-6 border-t border-subtle">
        <div class="w-9 h-9 rounded-full bg-surface-elevated border border-subtle flex items-center justify-center text-xs font-bold text-white font-mono">
          TO
        </div>
        <div>
          <div class="text-xs font-semibold text-white">${article.author}</div>
          <div class="text-[11px] text-slate-500">${article.authorRole}</div>
        </div>
      </div>
    </div>

    <!-- Featured Cover Image Frame -->
    <div class="my-8 rounded-xl border border-subtle bg-surface p-2 shadow-2xl overflow-hidden">
      <div class="px-3 py-2 border-b border-subtle text-[11px] font-mono text-slate-500 flex items-center justify-between">
        <span>Featured Interface Capture</span>
        <span class="text-emerald-400">Offline Ready</span>
      </div>
      <img src="${article.coverImage}" alt="${article.title}" class="w-full h-auto rounded-lg">
    </div>

    <!-- Executive Takeaways Box -->
    <div class="my-8 p-5 rounded-lg border border-subtle bg-surface-elevated">
      <div class="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3">Key Engineering Takeaways</div>
      <ul class="space-y-1">
        ${takeawaysList}
      </ul>
    </div>

    <!-- Article Content -->
    <article class="prose max-w-none pt-2 border-t border-subtle">
      ${article.content}
    </article>

    <!-- Product Action Box -->
    <div class="mt-16 p-8 rounded-xl border border-subtle bg-surface text-center">
      <h3 class="text-lg font-bold text-white mb-2">Build with Offlo</h3>
      <p class="text-xs text-slate-400 max-w-md mx-auto mb-6">
        Experience a 100% offline-first Kanban board built for high-velocity teams. Free with unlimited boards and collaborators.
      </p>
      <div class="flex flex-wrap items-center justify-center gap-3">
        <a href="/" class="px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs tracking-wide transition">
          Open Web App
        </a>
        <a href="https://play.google.com/store/apps/details?id=com.techorbit.offlo" target="_blank" class="px-5 py-2.5 rounded border border-subtle bg-black hover:bg-slate-900 text-slate-300 font-semibold text-xs transition">
          Download Android App (&lt;8 MB)
        </a>
      </div>
    </div>
  </main>

  <footer class="border-t border-subtle bg-[#07090d] py-12 text-xs text-slate-500 text-center">
    <div class="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <span>© 2026 TechOrbit Pvt Ltd. Offlo is an independent software tool.</span>
      <div class="flex items-center gap-6">
        <a href="/" class="hover:text-slate-300">Web App</a>
        <a href="/trello-alternative" class="hover:text-slate-300">Trello Alternative</a>
        <a href="/agile-sprint-planner" class="hover:text-slate-300">Sprint Planner</a>
        <a href="/blog" class="hover:text-slate-300">Blog Hub</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

function generateBlogIndexHTML(articles) {
  // Build 100% clickable cards with rich cover images
  const cards = articles.map(a => `
    <a href="/blog/${a.slug}" class="block group rounded-xl border border-subtle bg-surface hover:border-slate-600 transition overflow-hidden shadow-lg flex flex-col justify-between">
      <div>
        <!-- Card Cover Image -->
        <div class="relative w-full h-48 overflow-hidden bg-black border-b border-subtle">
          <img src="${a.coverImage}" alt="${a.title}" class="w-full h-full object-cover object-top opacity-85 group-hover:opacity-100 group-hover:scale-105 transition duration-300">
          <div class="absolute top-3 left-3">
            <span class="text-[10px] font-mono font-semibold px-2.5 py-1 rounded bg-[#0a0c10]/90 border border-subtle text-white uppercase tracking-wider backdrop-blur">
              ${a.category}
            </span>
          </div>
          <div class="absolute bottom-3 right-3">
            <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-black/80 text-slate-300 backdrop-blur">
              ${a.readTime}
            </span>
          </div>
        </div>

        <!-- Content Body -->
        <div class="p-5">
          <h2 class="text-base font-bold text-white group-hover:text-blue-400 transition mb-2 leading-snug">
            ${a.title}
          </h2>
          <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            ${a.subtitle}
          </p>
        </div>
      </div>

      <!-- Card Footer with explicitly clickable link cue -->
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

// Generate files
ARTICLES.forEach(article => {
  const filePath = path.join(BLOG_DIR, `${article.slug}.html`);
  fs.writeFileSync(filePath, generateArticleHTML(article), 'utf8');
});

fs.writeFileSync(path.join(BLOG_DIR, 'index.html'), generateBlogIndexHTML(ARTICLES), 'utf8');
console.log('✓ Regenerated 100% clickable blog index with rich visual covers and interactive media');
