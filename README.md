# Cuelead

A local-first lead tracker and lightweight CRM for freelancers, agencies, and small businesses. All data stays on your machine in a local SQLite database. No cloud, no accounts, no subscriptions.

## Download

- [macOS (.dmg)](https://github.com/MrExplodingGravy/cuelead/releases/download/1.0/Cuelead_1.0.0_aarch64.dmg)
- [Windows (.msi)](https://github.com/MrExplodingGravy/cuelead/releases/download/1.0/Cuelead_1.0.0_x64_en-US.msi)
- [Linux (.AppImage)](https://github.com/MrExplodingGravy/cuelead/releases/download/1.0/Cuelead_1.0.0_amd64.AppImage)

## Features

**Configurable pipeline** — Define your own stages with custom colors. Mark stages as terminal (won/lost). Not locked into someone else's workflow.

**Industry presets** — Pick a starting template on first launch: web development, sales, freelance/consulting, real estate, recruiting, or start blank. Each preset comes with relevant pipeline stages and custom fields.

**Custom fields** — Add your own fields to leads (text, number, select, checkbox, textarea). Adapt the app to whatever you're tracking without touching code.

**Outreach timeline** — Log emails, calls, meetings, follow-ups, and notes per lead. Everything shows as a chronological timeline in the lead detail view.

**Reminders and follow-ups** — Set reminders with dates. A dedicated follow-ups view groups them into overdue, today, and upcoming. One-click to mark complete.

**CSV import/export** — Bring in existing leads from a spreadsheet or export everything out. Uses native file dialogs.

**Bulk actions** — Select multiple leads and update status, priority, or delete in one operation.

**Search and filtering** — Filter by status, priority, or search across business name, contact, location, email, and notes.

**Stats dashboard** — Pipeline breakdown, lead counts, and basic analytics at a glance.

**Dark mode** — Toggle between light and dark themes. Preference is saved.

## Tech Stack

| Layer | Tech |
|-------|------|
| Desktop shell | Tauri v2 (Rust) |
| Frontend | React 19 |
| Build | Vite |
| State management | Zustand |
| Database | SQLite via tauri-plugin-sql |
| Table | TanStack Table v8 |
| Icons | Lucide React |
| Styling | Tailwind CSS v4 |

## Development

Prerequisites: Node.js 22+, Rust 1.77+

```sh
# Install dependencies
npm install

# Run in development
npm run tauri dev

# Build for production
npm run tauri build
```

The production build outputs to `src-tauri/target/release/bundle/`.

## Project Structure

```
src/
  components/
    leads/          Lead table, detail view, add modal, outreach timeline
    followups/      Reminder cards and follow-up views
    stats/          Dashboard analytics
    settings/       Pipeline stages, custom fields, theme, import/export
    onboarding/     First-launch preset picker
    layout/         App shell, sidebar, header
    shared/         Badges, toggles, confirm dialogs
  db/
    adapter.js      SQLite connection wrapper
    queries.js      All database operations
  stores/
    leadStore.js    Zustand store
  lib/
    constants.js    Default values
    presets.js      Industry preset definitions
    importCsv.js    CSV import logic
    exportCsv.js    CSV export logic
    utils.js        Helpers
src-tauri/
  migrations/       SQL schema migrations
  src/              Rust backend
```

## License

MIT
