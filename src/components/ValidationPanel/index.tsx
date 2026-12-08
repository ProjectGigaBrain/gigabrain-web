import { CheckCircle2, CircleAlert } from "lucide-react";

import type { RequirementClass, ValidationReport } from "@/services/api.types";

const label = (text: string) => text.replaceAll("_", " ");

const isStoryDimension = (name: string) => {
  const normalized = name.toLocaleLowerCase("en-US");
  return (
    normalized === "story" ||
    normalized === "story_complete" ||
    normalized === "user_story"
  );
};

function Score({ name, score, ok }: { name: string; score: number; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-2 text-sm">
      {ok ? (
        <CheckCircle2 className="size-4 text-emerald-600" />
      ) : (
        <CircleAlert className="size-4 text-amber-600" />
      )}
      <span className="capitalize">{label(name)}</span>
      <span className="ml-auto text-xs text-muted-foreground">{score.toFixed(2)}</span>
    </div>
  );
}

/** The Critic's scores (0 to 1) per competency, plus its findings. */
export function ValidationPanel({
  validation,
  requirementClass,
}: {
  validation?: ValidationReport | null;
  requirementClass?: RequirementClass | string | null;
}) {
  if (!validation) return null;

  const isNfr = requirementClass === "NFR";
  const failed = (validation.failed_dimensions ?? []).filter(
    (name) => !isNfr || !isStoryDimension(name),
  );
  const items = Object.entries(validation.scores ?? {}).filter(
    ([name]) => !isNfr || !isStoryDimension(name),
  );
  const document = Object.entries(validation.document ?? {}).filter(
    ([name, x]) => x.assessed && (!isNfr || !isStoryDimension(name)),
  );
  const findings = validation.findings ?? [];

  return (
    <details className="rounded-xl border px-3 py-2" open={failed.length > 0}>
      <summary className="cursor-pointer text-sm font-medium">
        Critic validation · <span className="capitalize">{label(validation.verdict)}</span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        {validation.verdict === "rejected" && (
          <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs">
            The Critic only informs: a requirement it rejects can still be approved, and the decision is yours. Read the
            findings below before approving.
          </p>
        )}
        {items.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map(([name, score]) => (
              <Score key={name} name={name} score={score} ok={!failed.includes(name)} />
            ))}
          </div>
        )}
        {document.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {document.map(([name, x]) => (
              <Score key={name} name={name} score={x.score} ok={x.passed} />
            ))}
          </div>
        )}
        {findings.length > 0 && (
          <ul className="flex flex-col gap-2 text-sm">
            {findings.map((finding, index) => (
              <li key={index} className="rounded-lg border p-2">
                <span className="mr-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs">
                  {finding.severity}
                </span>
                {finding.message}
                {finding.suggestion && (
                  <p className="mt-1 text-xs text-muted-foreground">{finding.suggestion}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        {validation.saved_with && (
          <p className="text-xs text-muted-foreground">
            Saved with report {validation.saved_with.report_id}
            {validation.saved_with.verdict ? ` (${label(validation.saved_with.verdict)})` : ""}.
          </p>
        )}
      </div>
    </details>
  );
}
