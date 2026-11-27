# ⚡ Offlo — Fast, Offline-First Kanban Board & Agile Task Manager

Organize workflows, track agile sprints, and collaborate with unlimited team members — with 100% offline reliability.

### 🚀 Quick Links
- **Google Play Store**: https://play.google.com/store/apps/details?id=com.techorbit.offlo
- **Live Web App**: https://offlo.techorbitpvt.com/
- **AlternativeTo**: https://alternativeto.net/software/offlo/
- **Product Hunt**: https://www.producthunt.com/products/offlo

---

### 💡 Why Offlo?
Most modern task management tools have become bloated, expensive, and fragile when internet connectivity drops. Offlo is designed from first principles to be **lightning-fast, completely offline-first, and friction-free**.

- 🚀 **100% Offline-First Architecture**: Create cards, reorganize lists, and manage boards on flights, subways, or remote locations. Everything queues safely in encrypted local storage and syncs automatically when back online.
- 👥 **Unlimited Free Team Collaboration**: No per-seat pricing, no 10-board paywalls, and no hidden subscriptions.
- ⚡ **Super Lightweight (< 8 MB)**: Starts instantly, uses minimal device RAM, and preserves battery life.
- 🔗 **Direct Android Deep-Link Interceptor**: Share a board or workspace link, and teammates on Android immediately open the native Offlo app with a single tap.
- 📅 **Multi-View Modes**: Switch effortlessly between classic visual Kanban columns, monthly Calendar views, and linear project planners.

---

### 🛠️ Key Features
- **Visual Kanban**: Smooth drag-and-drop gestures, custom status lists, card counters.
- **Rich Task Cards**: Color-coded priority labels, markdown notes, checklists with progress indicators, due date reminders.
- **Team Management**: Role-based permissions, workspace isolation, instant link invitations.
- **Productivity Tools**: Quick card filters, search autocomplete, export to JSON/CSV/PDF.

---

### 🏗️ Architecture & Tech Stack
- Frontend: React 18, TypeScript, Tailwind CSS, Vite
- Mobile Runtime: Capacitor 8 Android (SDK 35)
- Offline Engine: Encrypted local storage queue with conflict-free background sync
- Deep Links: Android AssetLinks + custom intent dispatcher
- Backend: RESTful PHP API with MySQL multi-tenant workspace isolation
