# Requirements Export Dropdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an Export button with a dropdown menu (`.md`, `.xml`, `.txt`, `.json`) to export loaded requirements on both the requirements list page and the individual requirement details page.

**Architecture:** Pure formatting and file-download utilities in `src/utils/export-requirements.ts` handle serializing `RequirementSummary[]` and `RequirementDetails` into Markdown, XML, Plain Text, and JSON. A reusable `ExportDropdown` component built on `@base-ui/react/menu` provides the accessible dropdown trigger and format options in both route headers.

**Tech Stack:** React 19, TypeScript, TanStack Router, `@base-ui/react/menu`, Lucide Icons, Tailwind CSS v4, Node built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-11-25-requirements-export-design.md`

## Global Constraints

- Export formats supported: `"md" | "xml" | "txt" | "json"`.
- List view exports only the summary data already loaded and filtered on screen (`filteredRequirements: RequirementSummary[]`).
- Detail view exports the loaded `requirement: RequirementDetails`.
- No new runtime dependencies; use `@base-ui/react/menu` and `lucide-react` already in `package.json`.

## Review Focus

- XML special characters (`&`, `<`, `>`, `"`, `'`) in requirement titles, statements, topics, or criteria must be escaped so exported `.xml` files are always well-formed.
- Null or optional fields (`statement: null`, `subtype: null`, `story: undefined`, `constraint: undefined`, empty `topics` or `acceptance_criteria`) must render cleanly without `"null"` or `"undefined"` literals leaking into `.md`, `.txt`, or `.xml`.
- Empty list or loading state must disable the export trigger button so users cannot download empty/broken files.

---

### Task 1: Requirement Export Formatters & Download Utility

**Files:**
- Create: `src/utils/export-requirements.ts`
- Test: `src/utils/export-requirements.test.ts`

**Interfaces:**
- Consumes: `RequirementSummary`, `RequirementDetails` from `@/services/api.types`
- Produces:
  - `export type ExportFormat = "md" | "xml" | "txt" | "json"`
  - `export const EXPORT_FORMAT_OPTIONS: ReadonlyArray<{ format: ExportFormat; label: string; extension: string; mimeType: string }>`
  - `export function formatRequirementsList(items: RequirementSummary[], format: ExportFormat): string`
  - `export function formatRequirementDetails(item: RequirementDetails, format: ExportFormat): string`
  - `export function downloadRequirementsFile(content: string, filenameBase: string, format: ExportFormat): void`

- [ ] **Step 1: Write the failing test in `src/utils/export-requirements.test.ts`**

```ts
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatRequirementsList,
  formatRequirementDetails,
} from "./export-requirements.ts";
import type { RequirementSummary, RequirementDetails } from "../services/api.types.ts";

const sampleSummary: RequirementSummary = {
  id: "REQ-001",
  title: "Fast & <Secure> Login",
  status: "active",
  current_version: 2,
  kind: "functional",
  topics: ["auth", "security"],
  statement: "The system shall authenticate users within 2s & log events.",
  story: {
    role: "registered user",
    goal: "sign in quickly",
    benefit: "I can access my dashboard",
  },
  acceptance_criteria: 3,
  class: "FR",
  subtype: null,
  created_at: "2026-11-20T10:00:00Z",
  updated_at: "2026-11-24T15:30:00Z",
};

const sampleDetails: RequirementDetails = {
  id: "REQ-001",
  title: "Fast & <Secure> Login",
  status: "active",
  current_version: 2,
  created_at: "2026-11-20T10:00:00Z",
  updated_at: "2026-11-24T15:30:00Z",
  content: {
    title: "Fast & <Secure> Login",
    statement: "The system shall authenticate users within 2s & log events.",
    class: "FR",
    subtype: null,
    topics: ["auth", "security"],
    story: {
      role: "registered user",
      goal: "sign in quickly",
      benefit: "I can access my dashboard",
    },
    acceptance_criteria: [
      {
        scenario: "Valid credentials",
        given: "a user on the login page",
        when: "they submit valid credentials",
        then: "they are redirected to the dashboard",
      },
    ],
  },
  quality: {
    ears: true,
    ears_pattern: "ubiquitous",
    criteria_count: 1,
    criteria_gherkin: true,
    vague_terms: [],
  },
  versions: [],
  links: [],
  trace: [],
};

describe("formatRequirementsList", () => {
  it("formats list as JSON", () => {
    const out = formatRequirementsList([sampleSummary], "json");
    const parsed = JSON.parse(out);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].id, "REQ-001");
  });

  it("formats list as Markdown without null leaks", () => {
    const out = formatRequirementsList([sampleSummary], "md");
    assert.match(out, /# Requirements/);
    assert.match(out, /## REQ-001 — Fast & <Secure> Login/);
    assert.match(out, /The system shall authenticate users within 2s & log events\./);
    assert.doesNotMatch(out, /\bnull\b|\bundefined\b/);
  });

  it("formats list as TXT", () => {
    const out = formatRequirementsList([sampleSummary], "txt");
    assert.match(out, /REQ-001: Fast & <Secure> Login/);
    assert.match(out, /Status: active/);
    assert.doesNotMatch(out, /\bnull\b|\bundefined\b/);
  });

  it("formats list as valid escaped XML", () => {
    const out = formatRequirementsList([sampleSummary], "xml");
    assert.match(out, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    assert.match(out, /<requirements count="1">/);
    assert.match(out, /<title>Fast &amp; &lt;Secure&gt; Login<\/title>/);
    assert.match(out, /<topic>auth<\/topic>/);
  });
});

describe("formatRequirementDetails", () => {
  it("formats details as JSON, MD, TXT, and XML with acceptance criteria", () => {
    const md = formatRequirementDetails(sampleDetails, "md");
    assert.match(md, /# REQ-001 — Fast & <Secure> Login/);
    assert.match(md, /Valid credentials/);
    assert.match(md, /Given.*a user on the login page/s);

    const xml = formatRequirementDetails(sampleDetails, "xml");
    assert.match(xml, /<requirement id="REQ-001">/);
    assert.match(xml, /<scenario>Valid credentials<\/scenario>/);

    const txt = formatRequirementDetails(sampleDetails, "txt");
    assert.match(txt, /Valid credentials/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --experimental-strip-types --test src/utils/export-requirements.test.ts`
Expected: FAIL with module not found `./export-requirements.ts`.

- [ ] **Step 3: Implement `src/utils/export-requirements.ts`**

Implement `ExportFormat`, `EXPORT_FORMAT_OPTIONS`, XML escaping (`escapeXml`), `formatRequirementsList`, `formatRequirementDetails`, and `downloadRequirementsFile` (creating a `Blob`, temporary `<a download>` element, clicking it, and revoking the object URL).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --experimental-strip-types --test src/utils/export-requirements.test.ts`
Expected: PASS (all tests green).

---

### Task 2: `ExportDropdown` UI Component & Route Integrations

**Files:**
- Create: `src/components/ExportDropdown/index.tsx`
- Modify: `src/routes/projects/$projectId/requirements/index.tsx`
- Modify: `src/routes/projects/$projectId/requirements/$id/index.tsx`

**Interfaces:**
- Consumes: `ExportFormat`, `EXPORT_FORMAT_OPTIONS`, `formatRequirementsList`, `formatRequirementDetails`, `downloadRequirementsFile` from `@/utils/export-requirements`
- Produces: `ExportDropdown` component accepting `{ onSelectFormat: (format: ExportFormat) => void; disabled?: boolean; label?: string }`

- [ ] **Step 1: Create `src/components/ExportDropdown/index.tsx`**

Use `@base-ui/react/menu` (`Menu.Root`, `Menu.Trigger`, `Menu.Portal`, `Menu.Positioner`, `Menu.Popup`, `Menu.Item`) with `buttonVariants({ variant: "outline" })` and `h-9 px-3` on `Menu.Trigger`, rendering `Download` icon, responsive label (`<span className="hidden sm:inline">{label}</span>`), and `ChevronDown` icon. Render each option from `EXPORT_FORMAT_OPTIONS` as a `Menu.Item` calling `onSelectFormat(option.format)`.

- [ ] **Step 2: Integrate `ExportDropdown` into `src/routes/projects/$projectId/requirements/index.tsx`**

In the `<header>` next to the `Update` button, render `<ExportDropdown disabled={isLoading || filteredRequirements.length === 0} onSelectFormat={(format) => downloadRequirementsFile(formatRequirementsList(filteredRequirements, format), `requirements-${projectId}`, format)} />`.

- [ ] **Step 3: Integrate `ExportDropdown` into `src/routes/projects/$projectId/requirements/$id/index.tsx`**

In the `<header>` next to the `Update` button, render `<ExportDropdown disabled={isLoading || !requirement} onSelectFormat={(format) => { if (!requirement) return; downloadRequirementsFile(formatRequirementDetails(requirement, format), `requirement-${requirement.id}`, format); }} />`.

- [ ] **Step 4: Run TypeScript build and linter to verify no errors**

Run: `npm run build && npm run lint`
Expected: PASS with zero TypeScript or ESLint errors.
