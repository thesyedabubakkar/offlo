# Show HN: Offlo – An Offline-First, Free Trello Alternative for Android

## 1. Post Title (Hacker News Title)
```text
Show HN: Offlo – Fast, offline-first Kanban board for Android (no login, no cloud lock-in)
```

---

## 2. Post Text (Submit as Text on news.ycombinator.com/submit)

```markdown
Hi HN,

I built Offlo (https://offlo.techorbitpvt.com), a fast, privacy-focused, offline-first Kanban board and sprint planner for Android.

### Why I built it:
Like many of you, I've used Trello, Jira, and Notion for years. But over time, modern productivity tools have become bloated:
- Mandatory cloud accounts, SSO walls, and subscription tiers.
- Spinners and network latency for basic card drag-and-drops.
- Useless when traveling, on the subway, or during poor mobile reception.
- Trello recently restricted free workspaces to a 10-board limit.

I wanted something that felt like a native, distraction-free utility:
1. **Zero Login / Zero Tracking**: Install it and you are on your board in 200ms. No email, no passwords, no telemetries.
2. **True Offline-First Architecture**: Powered by a local SQLite engine. Board state updates render in <16ms (optimistic UI), and you never lose work if your connection drops.
3. **No Artificial Limits**: Unlimited boards, columns, cards, priorities, checklists, and sprint tags.
4. **Data Ownership**: Export all your boards anytime to clean JSON or formatted PDF reports.

### Tech Stack:
- Built with React + TypeScript + Tailwind CSS
- Packaged via Capacitor 8 for Android
- Persistent local SQLite storage with optimistic UI updates
- Web landing pages built with pure semantic HTML and high-performance editorial design

### Links:
- Website: https://offlo.techorbitpvt.com
- Google Play Store: https://play.google.com/store/apps/details?id=com.techorbitpvt.offlo
- GitHub Repo: https://github.com/thesyedabubakkar/offlo

Would love your feedback on the interaction design, touch gestures, and what features you'd like to see next (e.g., local P2P sync via WebRTC or encrypted cloud backups).

Thanks!
```

---

## 3. Demo Video / GIF Outline (30–45 Seconds)

| Timestamp | Visual Action | Key Message / Subtitle |
| :--- | :--- | :--- |
| **0:00 - 0:05** | Launch app from cold start | Opens instantly (<200ms) directly into active sprint board. No login screen. |
| **0:05 - 0:15** | Toggle Airplane Mode ON (status bar icon clearly visible) | Airplane mode on: zero network. |
| **0:15 - 0:25** | Drag cards across columns, add a new card with "High Priority" tag and checklist items | Fluid <16ms interaction, smooth 60fps drag & drop without spinners. |
| **0:25 - 0:35** | Tap "Export" -> Generate JSON backup and instant PDF sprint summary | Full data sovereignty. One-tap JSON/PDF export. |
| **0:35 - 0:45** | Return to board list showing 12+ unlimited boards | 100% Free. No 10-board caps. No subscriptions. |
