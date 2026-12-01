import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatRequirementsList,
  formatRequirementDetails,
} from "./export-requirements.ts";
import type {
  RequirementSummary,
  RequirementDetails,
} from "../services/api.types.ts";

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
    assert.match(
      out,
      /The system shall authenticate users within 2s & log events\./,
    );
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
    assert.match(xml, /<requirement id="REQ-001" class="FR" status="active" version="2">/);
    assert.match(xml, /<scenario>Valid credentials<\/scenario>/);

    const txt = formatRequirementDetails(sampleDetails, "txt");
    assert.match(txt, /Valid credentials/);
  });
});
