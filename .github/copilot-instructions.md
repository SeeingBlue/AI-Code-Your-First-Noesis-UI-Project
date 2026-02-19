# Copilot instructions for this repository

## Project shape and runtime model
- This repo is a Horizon Worlds TypeScript script workspace with Noesis UI examples.
- Runtime code lives in `*.ts` components (root `AdminPanel.ts` and `NoesisUIExamples/Script/*.ts`).
- UI markup/assets live under `NoesisUIExamples/XAML/` and `ui/`.
- `NoesisUIExamples/` contains Noesis UI examples meant to be copied/adapted as reference patterns.
- Components are the unit of behavior: extend `Component`, define `propsDefinition`, and end files with `Component.register(...)`.
- Script host context matters: distinguish Local scripts (client host) vs Default scripts (server host).
- Player and World persistent storages are available only in Default (server) scripts.

## Core architecture patterns
- UI state flows through `NoesisGizmo.dataContext` objects, not direct XAML manipulation.
- Keep a stable `events` object of callable handlers in the data context; XAML buttons bind `Command` to `events.*`.
- Typical pattern is “domain data -> view-model conversion -> single `dataContext` assignment” (see `QuestTracker.ts`, `Rankings.ts`, `ItemGrid.ts`).
- World/server split exists in `AdminPanel.ts`: server sends `NetworkEvent`, client updates data context.
- Frame updates use `connectLocalBroadcastEvent(World.onUpdate, ...)` or `this.async.setInterval(...)`.

## Event and communication model
- Same-host script communication: use `LocalEvent`, `LocalBroadcastEvent`, or direct component access via `Entity.getComponent(...)`.
- Cross-host (server ↔ client) communication: use `NetworkEvent` and `NetworkBroadcastEvent`.
- `CodeBlockEvents` are server-broadcast events for gizmos and other server-side world lifecycle interactions.

## TS ↔ XAML integration rules
- When changing UI behavior, update both the script data-context shape and matching XAML bindings.
- Keep event names synchronized exactly (example bindings: `events.toggleRepair`, `events.questTrackerQuestSelectedEvent`).
- Asset paths are string-based and typically rooted at `CustomUI/TutorialResources/...`.
- Prefer examples with matching naming:
  - `NoesisUIExamples/Script/QuestTracker.ts` ↔ `NoesisUIExamples/XAML/AT_Station01_Quest_Tracker.xaml`
  - `NoesisUIExamples/Script/ItemGrid.ts` ↔ `NoesisUIExamples/XAML/AT_Station02_Item_Grid.xaml`
  - `NoesisUIExamples/Script/Rankings.ts` ↔ `NoesisUIExamples/XAML/AT_Station03_Rankings.xaml`
  - `NoesisUIExamples/Script/TabNavigation.ts` ↔ `NoesisUIExamples/XAML/AT_Station04_Tab_Navigation.xaml`

## TypeScript and coding conventions used here
- TS is strict (`tsconfig.json` has `strict: true`) and uses CommonJS modules.
- Horizon runtime expectations are ES5-oriented; avoid language features/patterns that depend on newer runtime semantics in-world.
- Use explicit interfaces/types for view models and enums for IDs/rarity constants.
- Use guard clauses for optional entities/props before gizmo or mesh access.
- Keep component fields private and avoid global mutable state.
- Prefer deterministic formatting for display strings (`padStart`, explicit `MM:SS` formatting).

## Workflow notes for agents
- Install dependencies: `npm install`
- Local type-check command: `npm exec tsc --noEmit`
- When unsure about API signatures, search `types/` first (`types/horizon_core.d.ts`, `types/horizon_noesis.d.ts`, related Horizon `*.d.ts` files).
- There are currently many baseline TS errors in `types/horizon_core.d.ts` (ambient `declare` issues); treat these as environment/type-definition noise unless your change touches `types/`.
- No test runner is configured in `package.json`; validate by targeted type-checking and by preserving existing script/XAML binding contracts.
- VS Code is configured to use workspace TypeScript SDK (`.vscode/settings.json`).

## Change-safety checklist
- Do not rename data-context properties without updating all XAML `Binding Path=...` usages.
- Do not hardcode new asset folders; reuse existing `CustomUI/TutorialResources` conventions.
- If adding a new command, place it under `dataContext.events` and bind from XAML via `Command`.
- For server/client features, keep authoritative logic on server and UI mutations on client.