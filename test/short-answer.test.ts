import { test } from "node:test";
import assert from "node:assert/strict";
import { rehypeShortAnswer } from "../src/index";

type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

const el = (tagName: string, text: string, properties: Record<string, unknown> = {}): Node => ({
  type: "element",
  tagName,
  properties,
  children: [{ type: "text", value: text }],
});
const nl = (): Node => ({ type: "text", value: "\n" });
const run = (children: Node[]) => {
  const tree = { type: "root", children };
  rehypeShortAnswer()(tree);
  return tree.children;
};

test("rehypeShortAnswer: wraps the heading and its first paragraph only", () => {
  const out = run([
    el("p", "Disclosure."),
    nl(),
    el("h2", "The Short Answer"),
    nl(),
    el("p", "The answer."),
    nl(),
    el("table", "rows"),
    nl(),
    el("h2", "Next"),
  ]);
  assert.deepEqual(out.map((n) => n.tagName ?? "#text"), ["p", "#text", "aside", "#text", "table", "#text", "h2"]);
  const aside = out[2];
  assert.deepEqual(aside.properties, { className: ["short-answer"], "aria-labelledby": "the-short-answer" });
  assert.deepEqual(aside.children!.filter((n) => n.tagName).map((n) => n.tagName), ["h2", "p"]);
  assert.equal(aside.children![0].properties!.id, "the-short-answer");
});

test("rehypeShortAnswer: keeps an id the heading already has", () => {
  const out = run([el("h2", "The Short Answer", { id: "answer" }), el("p", "The answer.")]);
  assert.equal(out[0].properties!["aria-labelledby"], "answer");
});

test("rehypeShortAnswer: leaves other headings, and a heading with no paragraph under it, alone", () => {
  const other = run([el("h2", "Short answers to common questions"), el("p", "Text.")]);
  assert.deepEqual(other.map((n) => n.tagName), ["h2", "p"]);
  const noParagraph = run([el("h2", "The Short Answer"), nl(), el("ul", "items")]);
  assert.deepEqual(noParagraph.map((n) => n.tagName ?? "#text"), ["h2", "#text", "ul"]);
  assert.equal(noParagraph[0].properties!.id, undefined);
});
