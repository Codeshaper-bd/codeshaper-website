import { test } from "node:test";
import assert from "node:assert/strict";
import { plainText, splitQuestion, visibleWhileStreaming } from "../src/lib/ai/present.ts";

test("the closing question is taken out so it can sit after the cards", () => {
  assert.deepEqual(splitQuestion("Good scope. These usually apply. Which two things must it do?"), { lead: "Good scope. These usually apply.", question: "Which two things must it do?" });
  assert.deepEqual(splitQuestion("Who is it for?"), { lead: "", question: "Who is it for?" });
  assert.deepEqual(splitQuestion("Here are the projects."), { lead: "Here are the projects.", question: null });
});

test("splitting never loses or invents words", () => {
  for (const text of ["A.\nB? C.", "Version 2.5 works. Ready?", "What? Now what?", "বাংলা। কী চান?", ""]) {
    const { lead, question } = splitQuestion(text);
    assert.equal([lead, question].filter(Boolean).join(" ").replace(/\s+/g, " "), text.replace(/\s+/g, " ").trim(), text);
  }
});


test("while arriving, a closing question is held back so it never jumps below the cards", () => {
  assert.equal(visibleWhileStreaming("These usually apply. Which two things"), "These usually apply.");
  assert.equal(visibleWhileStreaming("These usually apply. Which two things must it do?"), "These usually apply.");
  assert.equal(visibleWhileStreaming("Who is it"), "");
  // ordinary sentences keep arriving word by word
  assert.equal(visibleWhileStreaming("These usually apply. A short list"), "These usually apply. A short list");
  assert.equal(visibleWhileStreaming("What we do. Here are"), "What we do. Here are");
  assert.equal(visibleWhileStreaming(""), "");
});

test("Markdown a model writes anyway is shown as plain lines", () => {
  const reply = [
    "**Project Deployment & Technologies We Use**",
    "",
    "| Category | What We Do | Typical Technologies |",
    "|----------|------------|----------------------|",
    "| **Web** | • Responsive sites <br>• Progressive Web Apps | • Front-end: React, Vue <br>• Databases: PostgreSQL |",
    "| **Mobile** | • Native (iOS & Android) | • Swift, Kotlin |",
    "",
    "## Next step",
    "See [our work](https://codeshaper.net/work) or ask about `Next.js`.",
  ].join("\n");
  assert.equal(
    plainText(reply),
    [
      "Project Deployment & Technologies We Use",
      "",
      "- Web: Responsive sites, Progressive Web Apps · Front-end: React, Vue, Databases: PostgreSQL",
      "- Mobile: Native (iOS & Android) · Swift, Kotlin",
      "",
      "Next step",
      "See our work or ask about Next.js.",
    ].join("\n"),
  );
  assert.equal(plainText("Line one<br>Line two"), "Line one\nLine two");
});

test("plain text, lists, prices and Bangla pass through unchanged", () => {
  for (const text of ["We build web and mobile apps.\n\n- Shopify stores\n- Custom platforms", "Costs depend on scope: 2 * 3 is not a price.", "আমরা ওয়েবসাইট বানাই। কী দরকার?", "Version 2.5 - stable", ""]) {
    assert.equal(plainText(text), text);
  }
});
