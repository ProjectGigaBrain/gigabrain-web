# Requirements Export Dropdown — Design Spec

## Intent & Why
Users want to export generated and saved requirements directly from the requirements list screen (`src/routes/projects/$projectId/requirements/index.tsx`) and the individual requirement details screen (`src/routes/projects/$projectId/requirements/$id/index.tsx`) into `.md`, `.xml`, `.txt`, or `.json` files via an Export button with a format-selection dropdown.

## Goals
- Provide an `ExportDropdown` button in the header of the requirements list page and the requirement details page.
- Support exporting to 4 formats: Markdown (`.md`), XML (`.xml`), Plain Text (`.txt`), and JSON (`.json`).
- On the requirements list page, export the currently loaded & filtered `RequirementSummary[]` items without extra network requests.
- On the individual requirement details page, export the loaded `RequirementDetails` object without extra network requests.
- Disable the export button when data is loading, missing, or when the filtered list is empty.

## Non-Goals
- Fetching full details per item in batch from the list view.
- Server-side export endpoints.

## Approaches Considered
1. **Client-side serialization from in-memory state (Selected):** Serialize the already-loaded `RequirementSummary[]` (list view) or `RequirementDetails` (detail view) into `.md`, `.xml`, `.txt`, or `.json` and trigger a browser download via `Blob` and `URL.createObjectURL`. Fast, zero network latency, matches user preference.
2. **Batch-fetching full details on list export:** Rejected by user in favor of exporting the summary data already loaded on screen.
3. **Backend export endpoint:** Unnecessary complexity when data is already in the client.

## Design
- **`src/utils/export-requirements.ts`**:
  - `ExportFormat = "md" | "xml" | "txt" | "json"`
  - `formatRequirementsList(items: RequirementSummary[], format: ExportFormat): string`
  - `formatRequirementDetails(item: RequirementDetails, format: ExportFormat): string`
  - `downloadRequirementsFile(content: string, filenameBase: string, format: ExportFormat): void`
- **`src/components/ExportDropdown/index.tsx`**:
  - Uses `@base-ui/react/menu` (`Menu.Root`, `Menu.Trigger`, `Menu.Portal`, `Menu.Positioner`, `Menu.Popup`, `Menu.Item`) styled consistently with the project's `buttonVariants({ variant: "outline" })` and popover tokens (`bg-popover text-popover-foreground border rounded-xl shadow-md`).
  - Props: `onSelectFormat: (format: ExportFormat) => void`, `disabled?: boolean`, `label?: string`.
- **Page Integrations**:
  - `src/routes/projects/$projectId/requirements/index.tsx`: Place `ExportDropdown` next to the `Update` button in `<header>`. Exports `filteredRequirements` with base filename `requirements-${projectId}`. Disabled when `isLoading || filteredRequirements.length === 0`.
  - `src/routes/projects/$projectId/requirements/$id/index.tsx`: Place `ExportDropdown` next to the `Update` button in `<header>`. Exports `requirement` with base filename `requirement-${requirement.id}`. Disabled when `isLoading || !requirement`.
