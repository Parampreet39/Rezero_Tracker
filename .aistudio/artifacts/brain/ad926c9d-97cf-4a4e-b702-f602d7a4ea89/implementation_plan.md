# Re:Zero Tracker & Companion — Quality Overhaul, Deduplication & UX Polish

This overhaul resolves functional bugs, removes duplicated logic and redundant UI across the application, introduces granular backup/restore and reset controls, and refines visual clarity while preserving offline browser and desktop executable compatibility.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> All core behavior preferences from the planning interview are locked into this design. Please confirm the plan below to begin implementation.

- **Confirmed Decision 1 — Progression Barriers + Spoiler Slider**: Story arcs completed in the tracker unlock automatically across the Character Codex, Continental World Map, Return by Death Loop Ledger, and Witch Factor Tree, while the arc slider acts as a live preview override (including per-entry reveal buttons and a "Sync with Progress" reset action).
- **Confirmed Decision 2 — Granular Reset & Export/Import**: Standard progress resets leave custom Chapter Codex edits and deletions untouched; an explicit "Full App Reset" option clears progress, Codex edits, and theme customization together. A dedicated Backup & Sync dialog lets you export **Progress Only**, **Codex Edits Only**, or **Both**, and selectively import **Progress Only**, **Edits Only**, or **Both**.
- **Confirmed Decision 3 — Full Polish Scope**: Alongside bug fixes and code deduplication, UI/UX polish cleans up keyboard shortcuts, redundant header/hero elements, hardcoded metrics, audio resource handling, and data catalog typos.

---

### 1. Overview & Core Concept

- **What It Does**: Elevates the tracker into a cohesive, reliable companion app where reading progress, spoiler protections, chapter editing, analytics, and backup workflows stay synchronized without stale state, dead buttons, or duplicated UI.
- **Target Audience / Persona**: Re:Zero web novel and light novel readers tracking progression offline in a browser or desktop window while customizing their chapter catalog and protecting themselves from future-arc spoilers.
- **Key Value**: Eliminates broken spoiler-slider controls, accidental shortcut collisions, redundant header/banner clutter, and all-or-nothing reset/backup limitations.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Spoiler-Safe Lore Exploration**: Completing all chapters of an arc in the tracker immediately unlocks that arc's characters, regions, death loops, and authorities. Adjusting the top arc slider or clicking "Unlock All" overrides the barrier for previewing future arcs; clicking "Sync with Progress" snaps back to completed-arc protection.
  2. **Granular Backup & Restore**: Clicking Export/Import opens a single clean Backup & Sync dialog. Users choose to download **Progress Only**, **Codex Edits Only**, or **Full Backup (Both)**, and when uploading a JSON file, see detected sections and choose whether to restore **Progress Only**, **Edits Only**, or **Both**.
  3. **Targeted vs. Full Reset**: Opening Reset defaults to progress-only options (Start from Zero, Reset Current Arc, Curated Baseline) without touching Codex edits. Choosing **Full App Reset** requires explicit confirmation before wiping progress, custom/deleted chapters, and theme settings.
  4. **Keyboard & Codex Editing Flow**: Pressing `Escape` cleanly dismisses any active modal or exits inline Chapter Dossier edit mode first; only when no overlay is open does it toggle the Command Palette (`Cmd/Ctrl+K` always works, and Arrow/Enter keys navigate results).
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Editorial dark-slate chronicle workspace paired with customizable character accents, keeping 60% neutral dark surfaces, 30% structural hairline-bordered containers, and 10% dynamic character accent highlights.
  - *Typography & Hierarchy*: Preserves configured `Plus Jakarta Sans` / `Cinzel` display hierarchy paired with tabular monospace numerals (`tabular-nums`) for all chapter counters, dates, percentages, and velocity forecasts.
  - *Component Styling & Layout*: Single-elevation flat panels separated by 1px borders (`border-slate-800`) and clean whitespace rather than nested shadowed boxes. Consolidates redundant header actions (merging duplicate settings triggers into one clear Settings button) and removes duplicated hero quotes and static pill clutter in favor of clean `·`-separated metadata.
- **Interactive Feedback & Motion**: Micro-interactions settle under `200ms`; audio chimes and RBD heartbeats reuse a single shared audio engine that strictly respects the user's sound toggle; destructive actions use inline confirmation states with clear toast feedback.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Unified Spoiler Barrier Controller**
  - *Chosen Approach*: Consolidate arc-completion checks and slider override state into one shared hook and one reusable barrier bar component consumed by all four lore modules.
  - *Why*: Eliminates four copies of identical completion logic and ensures "Reveal Up To Arc X", "Unlock All", and "Sync with Progress" work identically everywhere.
  - *Alternatives Considered*: Patching each component independently — rejected because divergence between Witch Factor Tree and the other three modules caused the original bug.

- **Decision 2 — Modal-Based Granular Backup & Sync**
  - *Chosen Approach*: Present Export (Progress / Edits / Both) and Import (detected scope selector) inside a focused Backup & Sync dialog rather than crowding the filter toolbar with six separate buttons.
  - *Why*: Keeps the main Chapter Codex filter bar compact and prevents accidental partial overwrites during JSON restore.
  - *Alternatives Considered*: Separate dropdown menus or six toolbar buttons — rejected due to visual clutter and weak file validation feedback.

- **Decision 3 — Shared Chapter Form Fields**
  - *Chosen Approach*: Extract reusable form sections (arc, category, synopsis, reorderable plot points, characters, tags, quote, checkpoint, guidance) shared by both the Dossier Editor and the Add Chapter Modal.
  - *Why*: Removes ~250 lines of duplicate JSX/state logic and guarantees consistent validation, keyboard `Enter` tag/point addition, and layout across editing and creation.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```
┌────────────────────────────────────────────────────────────────────┐
│  App Shell & Context Providers (Theme/Audio + Chapter Codex Store) │
│   ├─ Unified Keyboard Coordinator (Modal/Edit Esc priority, Cmd+K) │
│   └─ Shared Audio Engine (Singleton AudioContext + soundEnabled)   │
└───────────────────┬────────────────────────────────┬───────────────┘
                    │                                │
        ┌───────────▼───────────┐        ┌───────────▼───────────┐
        │   Chapter Workspace   │        │   Spoiler-Gated Lore  │
        │  ├─ Single Settings   │        │  Shared Barrier Hook  │
        │  │  Header Trigger    │        │  + Reusable Slider UI │
        │  ├─ Hero & Lore Cards │        │  ├─ Character Codex   │
        │  │  (Live Metrics)    │        │  ├─ World Map         │
        │  ├─ Filter Toolbar    │        │  ├─ RBD Loop Ledger   │
        │  │  └─ Backup & Sync  │        │  └─ Witch Factor Tree │
        │  ├─ Reset Modal       │        └───────────────────────┘
        │  │  (Progress / Full) │
        │  └─ Codex Drawer &    │
        │     Add Modal         │
        │     └─ Shared Editor  │
        │        Form Fields    │
        └───────────────────────┘
```

- **Data Model & Cleanup**:
  - *Canonical Catalog Hygiene*: Repair the truncated Arc 2 Chapter 34 title, normalize capitalization typos in Arc 2 titles, and disambiguate the duplicate `"Reincarnating / Another World SS Paper"` entry between Arc 1 Side Stories and Reference Databooks.
  - *Live Computed Metrics*: Replace hardcoded chapter totals, forecast milestone labels (`Arc 3` remaining count), and stale hero banner figures with live values computed from active `chapters` and `userState`.
  - *Achievements Resilience*: Allow arc completion badges to unlock via either canonical milestone IDs or 100% completion of that arc's active chapters (accounting for edited/deleted chapters).
- **Interactive Component & State Mapping**:
  - *Backup & Sync Flow*: Export generates versioned JSON tagged with explicit scope (`progress`, `edits`, or `full`). Import parses the JSON structure (supporting legacy v1 progress backups, v2 full backups, and standalone edit/progress files), displays available sections, and enables selective checkboxes before applying state and showing a confirmation toast.
  - *Reset Flow*: Selecting one of the three progress-only modes updates reading state only. Selecting **Full App Reset** activates a confirmation step before invoking progress zeroing, Codex edit/deletion wipe, and customization reset.
  - *Barrier State Sync*: `isUnlocked = isArcCompleted(requiredArc) || (sliderOverrideArc >= requiredArc) || manuallyRevealed`. Clicking any arc button updates `sliderOverrideArc`; clicking "Sync with Progress" clears the override so completion state governs locks cleanly.
