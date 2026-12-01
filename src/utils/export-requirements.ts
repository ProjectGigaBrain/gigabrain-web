import type {
  AcceptanceCriterion,
  RequirementDetails,
  RequirementSummary,
} from "../services/api.types.ts";

export type ExportFormat = "md" | "xml" | "txt" | "json";

export interface ExportFormatOption {
  format: ExportFormat;
  label: string;
  extension: string;
  mimeType: string;
}

export const EXPORT_FORMAT_OPTIONS: ReadonlyArray<ExportFormatOption> = [
  {
    format: "md",
    label: "Markdown (.md)",
    extension: "md",
    mimeType: "text/markdown;charset=utf-8",
  },
  {
    format: "xml",
    label: "XML (.xml)",
    extension: "xml",
    mimeType: "application/xml;charset=utf-8",
  },
  {
    format: "txt",
    label: "Text (.txt)",
    extension: "txt",
    mimeType: "text/plain;charset=utf-8",
  },
  {
    format: "json",
    label: "JSON (.json)",
    extension: "json",
    mimeType: "application/json;charset=utf-8",
  },
] as const;

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function classNameLabel(reqClass: string | undefined): string {
  if (reqClass === "FR") return "Functional (FR)";
  if (reqClass === "NFR") return "Non-functional (NFR)";
  return reqClass || "Unspecified";
}

function formatSummaryMarkdown(items: RequirementSummary[]): string {
  const lines: string[] = [
    "# Requirements",
    "",
    `Total requirements: ${items.length}`,
    "",
  ];

  for (const item of items) {
    lines.push(`## ${item.id} — ${item.title}`);
    lines.push("");
    lines.push(`- **Class:** ${classNameLabel(item.class)}`);
    if (item.subtype) {
      lines.push(`- **Subtype:** ${item.subtype}`);
    }
    lines.push(`- **Status:** ${item.status}`);
    lines.push(`- **Version:** v${item.current_version}`);
    if (item.kind) {
      lines.push(`- **Kind:** ${item.kind}`);
    }
    lines.push(`- **Acceptance Criteria Count:** ${item.acceptance_criteria ?? 0}`);
    if (item.topics?.length) {
      lines.push(`- **Topics:** ${item.topics.join(", ")}`);
    }
    if (item.created_at) {
      lines.push(`- **Created at:** ${item.created_at}`);
    }
    if (item.updated_at) {
      lines.push(`- **Updated at:** ${item.updated_at}`);
    }

    if (item.statement) {
      lines.push("");
      lines.push("### Statement");
      lines.push("");
      lines.push(item.statement);
    }

    if (
      item.story &&
      (item.story.role?.trim() ||
        item.story.goal?.trim() ||
        item.story.benefit?.trim())
    ) {
      lines.push("");
      lines.push("### User Story");
      lines.push("");
      lines.push(
        `As a **${item.story.role}**, I want **${item.story.goal}** so that **${item.story.benefit}**.`,
      );
    }

    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}

function formatSummaryTxt(items: RequirementSummary[]): string {
  const lines: string[] = [
    "REQUIREMENTS",
    `Total: ${items.length}`,
    "============================================================",
    "",
  ];

  for (const item of items) {
    lines.push(`${item.id}: ${item.title}`);
    lines.push(`Class: ${classNameLabel(item.class)}`);
    if (item.subtype) {
      lines.push(`Subtype: ${item.subtype}`);
    }
    lines.push(`Status: ${item.status}`);
    lines.push(`Version: v${item.current_version}`);
    if (item.kind) {
      lines.push(`Kind: ${item.kind}`);
    }
    lines.push(`Acceptance Criteria Count: ${item.acceptance_criteria ?? 0}`);
    if (item.topics?.length) {
      lines.push(`Topics: ${item.topics.join(", ")}`);
    }
    if (item.created_at) {
      lines.push(`Created at: ${item.created_at}`);
    }
    if (item.updated_at) {
      lines.push(`Updated at: ${item.updated_at}`);
    }
    if (item.statement) {
      lines.push("");
      lines.push("Statement:");
      lines.push(item.statement);
    }
    if (
      item.story &&
      (item.story.role?.trim() ||
        item.story.goal?.trim() ||
        item.story.benefit?.trim())
    ) {
      lines.push("");
      lines.push(
        `User Story: As a ${item.story.role}, I want ${item.story.goal} so that ${item.story.benefit}.`,
      );
    }
    lines.push("");
    lines.push("------------------------------------------------------------");
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}

function formatSummaryXml(items: RequirementSummary[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<requirements count="${items.length}">`,
  ];

  for (const item of items) {
    lines.push(
      `  <requirement id="${escapeXml(item.id)}" class="${escapeXml(item.class)}" status="${escapeXml(item.status)}" version="${escapeXml(item.current_version)}">`,
    );
    lines.push(`    <title>${escapeXml(item.title)}</title>`);
    if (item.kind) {
      lines.push(`    <kind>${escapeXml(item.kind)}</kind>`);
    }
    if (item.subtype) {
      lines.push(`    <subtype>${escapeXml(item.subtype)}</subtype>`);
    }
    if (item.statement) {
      lines.push(`    <statement>${escapeXml(item.statement)}</statement>`);
    }
    if (
      item.story &&
      (item.story.role?.trim() ||
        item.story.goal?.trim() ||
        item.story.benefit?.trim())
    ) {
      lines.push("    <story>");
      lines.push(`      <role>${escapeXml(item.story.role)}</role>`);
      lines.push(`      <goal>${escapeXml(item.story.goal)}</goal>`);
      lines.push(`      <benefit>${escapeXml(item.story.benefit)}</benefit>`);
      lines.push("    </story>");
    }
    lines.push(
      `    <acceptance_criteria_count>${escapeXml(item.acceptance_criteria ?? 0)}</acceptance_criteria_count>`,
    );
    if (item.topics?.length) {
      lines.push("    <topics>");
      for (const topic of item.topics) {
        lines.push(`      <topic>${escapeXml(topic)}</topic>`);
      }
      lines.push("    </topics>");
    }
    if (item.created_at) {
      lines.push(`    <created_at>${escapeXml(item.created_at)}</created_at>`);
    }
    if (item.updated_at) {
      lines.push(`    <updated_at>${escapeXml(item.updated_at)}</updated_at>`);
    }
    lines.push("  </requirement>");
  }

  lines.push("</requirements>");
  return lines.join("\n") + "\n";
}

export function formatRequirementsList(
  items: RequirementSummary[],
  format: ExportFormat,
): string {
  switch (format) {
    case "json":
      return JSON.stringify(items, null, 2) + "\n";
    case "md":
      return formatSummaryMarkdown(items);
    case "txt":
      return formatSummaryTxt(items);
    case "xml":
      return formatSummaryXml(items);
  }
}

function formatDetailsMarkdown(item: RequirementDetails): string {
  const content = item.content;
  const reqClass = content?.class;
  const criteria: AcceptanceCriterion[] = Array.isArray(
    content?.acceptance_criteria,
  )
    ? content.acceptance_criteria
    : [];
  const createdAt =
    typeof item.created_at === "string" ? item.created_at : null;
  const updatedAt =
    typeof item.updated_at === "string" ? item.updated_at : null;

  const lines: string[] = [
    `# ${item.id} — ${item.title}`,
    "",
    `- **Class:** ${classNameLabel(reqClass)}`,
  ];

  if (content?.subtype) {
    lines.push(`- **Subtype:** ${content.subtype}`);
  }
  lines.push(`- **Status:** ${item.status}`);
  lines.push(`- **Version:** v${item.current_version}`);
  if (content?.topics?.length) {
    lines.push(`- **Topics:** ${content.topics.join(", ")}`);
  }
  if (createdAt) {
    lines.push(`- **Created at:** ${createdAt}`);
  }
  if (updatedAt) {
    lines.push(`- **Updated at:** ${updatedAt}`);
  }

  if (content?.statement) {
    lines.push("");
    lines.push("## Description");
    lines.push("");
    lines.push(content.statement);
  }

  if (
    reqClass !== "NFR" &&
    content?.story &&
    (content.story.role?.trim() ||
      content.story.goal?.trim() ||
      content.story.benefit?.trim())
  ) {
    lines.push("");
    lines.push("## User Story");
    lines.push("");
    lines.push(
      `As a **${content.story.role}**, I want **${content.story.goal}** so that **${content.story.benefit}**.`,
    );
  }

  if (reqClass === "NFR" && content?.constraint) {
    lines.push("");
    lines.push("## Constraint Card");
    lines.push("");
    lines.push(`- **Quality:** ${content.constraint.quality}`);
    lines.push(`- **Applies to:** ${content.constraint.scope}`);
    lines.push(`- **Measure:** ${content.constraint.measure}`);
  }

  if (criteria.length > 0) {
    lines.push("");
    lines.push("## Acceptance Criteria");
    lines.push("");
    criteria.forEach((criterion, index) => {
      lines.push(
        `### ${index + 1}. ${criterion.scenario || `Criterion ${index + 1}`}`,
      );
      lines.push("");
      lines.push(`- **Given:** ${criterion.given || "—"}`);
      lines.push(`- **When:** ${criterion.when || "—"}`);
      lines.push(`- **Then:** ${criterion.then || "—"}`);
      lines.push("");
    });
  }

  if (item.quality) {
    lines.push("## Quality");
    lines.push("");
    lines.push(
      `- **EARS Pattern:** ${item.quality.ears ? "Fulfilled" : "Not fulfilled"}${item.quality.ears_pattern ? ` (${item.quality.ears_pattern})` : ""}`,
    );
    lines.push(
      `- **Gherkin Criteria:** ${item.quality.criteria_gherkin ? "Fulfilled" : "Not fulfilled"}`,
    );
    lines.push(`- **Number of Criteria:** ${item.quality.criteria_count}`);
    lines.push(
      `- **Vague Terms:** ${item.quality.vague_terms?.length ? item.quality.vague_terms.join(", ") : "None detected"}`,
    );
  }

  if (item.links?.length) {
    lines.push("");
    lines.push("## Traceability & Links");
    lines.push("");
    for (const link of item.links) {
      const relatedId =
        link.source_id === item.id ? link.target_id : link.source_id;
      lines.push(
        `- **${link.kind.replaceAll("_", " ")}:** ${relatedId}${link.reason ? ` — ${link.reason}` : ""}`,
      );
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}

function formatDetailsTxt(item: RequirementDetails): string {
  const content = item.content;
  const reqClass = content?.class;
  const criteria: AcceptanceCriterion[] = Array.isArray(
    content?.acceptance_criteria,
  )
    ? content.acceptance_criteria
    : [];
  const createdAt =
    typeof item.created_at === "string" ? item.created_at : null;
  const updatedAt =
    typeof item.updated_at === "string" ? item.updated_at : null;

  const lines: string[] = [
    `${item.id}: ${item.title}`,
    "============================================================",
    `Class: ${classNameLabel(reqClass)}`,
  ];

  if (content?.subtype) {
    lines.push(`Subtype: ${content.subtype}`);
  }
  lines.push(`Status: ${item.status}`);
  lines.push(`Version: v${item.current_version}`);
  if (content?.topics?.length) {
    lines.push(`Topics: ${content.topics.join(", ")}`);
  }
  if (createdAt) {
    lines.push(`Created at: ${createdAt}`);
  }
  if (updatedAt) {
    lines.push(`Updated at: ${updatedAt}`);
  }

  if (content?.statement) {
    lines.push("");
    lines.push("Description:");
    lines.push(content.statement);
  }

  if (
    reqClass !== "NFR" &&
    content?.story &&
    (content.story.role?.trim() ||
      content.story.goal?.trim() ||
      content.story.benefit?.trim())
  ) {
    lines.push("");
    lines.push(
      `User Story: As a ${content.story.role}, I want ${content.story.goal} so that ${content.story.benefit}.`,
    );
  }

  if (reqClass === "NFR" && content?.constraint) {
    lines.push("");
    lines.push("Constraint Card:");
    lines.push(`  Quality: ${content.constraint.quality}`);
    lines.push(`  Applies to: ${content.constraint.scope}`);
    lines.push(`  Measure: ${content.constraint.measure}`);
  }

  if (criteria.length > 0) {
    lines.push("");
    lines.push("Acceptance Criteria:");
    criteria.forEach((criterion, index) => {
      lines.push(
        `  ${index + 1}. ${criterion.scenario || `Criterion ${index + 1}`}`,
      );
      lines.push(`     Given: ${criterion.given || "—"}`);
      lines.push(`     When: ${criterion.when || "—"}`);
      lines.push(`     Then: ${criterion.then || "—"}`);
    });
  }

  if (item.quality) {
    lines.push("");
    lines.push("Quality:");
    lines.push(
      `  EARS Pattern: ${item.quality.ears ? "Fulfilled" : "Not fulfilled"}${item.quality.ears_pattern ? ` (${item.quality.ears_pattern})` : ""}`,
    );
    lines.push(
      `  Gherkin Criteria: ${item.quality.criteria_gherkin ? "Fulfilled" : "Not fulfilled"}`,
    );
    lines.push(`  Number of Criteria: ${item.quality.criteria_count}`);
    lines.push(
      `  Vague Terms: ${item.quality.vague_terms?.length ? item.quality.vague_terms.join(", ") : "None detected"}`,
    );
  }

  if (item.links?.length) {
    lines.push("");
    lines.push("Traceability & Links:");
    for (const link of item.links) {
      const relatedId =
        link.source_id === item.id ? link.target_id : link.source_id;
      lines.push(
        `  - ${link.kind.replaceAll("_", " ")}: ${relatedId}${link.reason ? ` (${link.reason})` : ""}`,
      );
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}

function formatDetailsXml(item: RequirementDetails): string {
  const content = item.content;
  const reqClass = content?.class;
  const criteria: AcceptanceCriterion[] = Array.isArray(
    content?.acceptance_criteria,
  )
    ? content.acceptance_criteria
    : [];
  const createdAt =
    typeof item.created_at === "string" ? item.created_at : null;
  const updatedAt =
    typeof item.updated_at === "string" ? item.updated_at : null;

  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<requirement id="${escapeXml(item.id)}" class="${escapeXml(reqClass ?? "")}" status="${escapeXml(item.status)}" version="${escapeXml(item.current_version)}">`,
    `  <title>${escapeXml(item.title)}</title>`,
  ];

  if (content?.subtype) {
    lines.push(`  <subtype>${escapeXml(content.subtype)}</subtype>`);
  }
  if (content?.statement) {
    lines.push(`  <statement>${escapeXml(content.statement)}</statement>`);
  }
  if (createdAt) {
    lines.push(`  <created_at>${escapeXml(createdAt)}</created_at>`);
  }
  if (updatedAt) {
    lines.push(`  <updated_at>${escapeXml(updatedAt)}</updated_at>`);
  }

  if (content?.topics?.length) {
    lines.push("  <topics>");
    for (const topic of content.topics) {
      lines.push(`    <topic>${escapeXml(topic)}</topic>`);
    }
    lines.push("  </topics>");
  }

  if (
    reqClass !== "NFR" &&
    content?.story &&
    (content.story.role?.trim() ||
      content.story.goal?.trim() ||
      content.story.benefit?.trim())
  ) {
    lines.push("  <story>");
    lines.push(`    <role>${escapeXml(content.story.role)}</role>`);
    lines.push(`    <goal>${escapeXml(content.story.goal)}</goal>`);
    lines.push(`    <benefit>${escapeXml(content.story.benefit)}</benefit>`);
    lines.push("  </story>");
  }

  if (reqClass === "NFR" && content?.constraint) {
    lines.push("  <constraint>");
    lines.push(`    <quality>${escapeXml(content.constraint.quality)}</quality>`);
    lines.push(`    <scope>${escapeXml(content.constraint.scope)}</scope>`);
    lines.push(`    <measure>${escapeXml(content.constraint.measure)}</measure>`);
    lines.push("  </constraint>");
  }

  if (criteria.length > 0) {
    lines.push("  <acceptance_criteria>");
    for (const criterion of criteria) {
      lines.push("    <criterion>");
      lines.push(`      <scenario>${escapeXml(criterion.scenario)}</scenario>`);
      lines.push(`      <given>${escapeXml(criterion.given)}</given>`);
      lines.push(`      <when>${escapeXml(criterion.when)}</when>`);
      lines.push(`      <then>${escapeXml(criterion.then)}</then>`);
      lines.push("    </criterion>");
    }
    lines.push("  </acceptance_criteria>");
  }

  if (item.quality) {
    lines.push("  <quality>");
    lines.push(`    <ears>${escapeXml(item.quality.ears)}</ears>`);
    if (item.quality.ears_pattern) {
      lines.push(
        `    <ears_pattern>${escapeXml(item.quality.ears_pattern)}</ears_pattern>`,
      );
    }
    lines.push(
      `    <criteria_gherkin>${escapeXml(item.quality.criteria_gherkin)}</criteria_gherkin>`,
    );
    lines.push(
      `    <criteria_count>${escapeXml(item.quality.criteria_count)}</criteria_count>`,
    );
    if (item.quality.vague_terms?.length) {
      lines.push("    <vague_terms>");
      for (const term of item.quality.vague_terms) {
        lines.push(`      <term>${escapeXml(term)}</term>`);
      }
      lines.push("    </vague_terms>");
    }
    lines.push("  </quality>");
  }

  if (item.links?.length) {
    lines.push("  <links>");
    for (const link of item.links) {
      lines.push(
        `    <link id="${escapeXml(link.id)}" kind="${escapeXml(link.kind)}" source_id="${escapeXml(link.source_id)}" target_id="${escapeXml(link.target_id)}">`,
      );
      if (link.reason) {
        lines.push(`      <reason>${escapeXml(link.reason)}</reason>`);
      }
      lines.push("    </link>");
    }
    lines.push("  </links>");
  }

  lines.push("</requirement>");
  return lines.join("\n") + "\n";
}

export function formatRequirementDetails(
  item: RequirementDetails,
  format: ExportFormat,
): string {
  switch (format) {
    case "json":
      return JSON.stringify(item, null, 2) + "\n";
    case "md":
      return formatDetailsMarkdown(item);
    case "txt":
      return formatDetailsTxt(item);
    case "xml":
      return formatDetailsXml(item);
  }
}

export function downloadRequirementsFile(
  content: string,
  filenameBase: string,
  format: ExportFormat,
): void {
  const option =
    EXPORT_FORMAT_OPTIONS.find((item) => item.format === format) ??
    EXPORT_FORMAT_OPTIONS[0];
  const safeBase = filenameBase.replace(/[^a-zA-Z0-9._-]+/g, "-");
  const blob = new Blob([content], { type: option.mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeBase}.${option.extension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
