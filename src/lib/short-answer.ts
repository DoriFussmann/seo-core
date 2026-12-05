const HEADING = "The Short Answer";

type Node = {
  type?: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

function textOf(node: Node): string {
  if (node.type === "text" && typeof node.value === "string") return node.value;
  if (!Array.isArray(node.children)) return "";
  return node.children.map(textOf).join("");
}

function isBlank(node: Node): boolean {
  return node.type === "text" && typeof node.value === "string" && !node.value.trim();
}

/**
 * Wrap "## The Short Answer" and the paragraph under it in an aside, so a site
 * can style the pair as a card (`.short-answer`), the way Key Takeaways is.
 *
 * Only the heading and its first paragraph go in: a table, list or cards that
 * follow stay in the article flow. A heading with no paragraph directly under
 * it is left alone. Top-level headings only, like the article body's own CSS.
 */
export function rehypeShortAnswer() {
  return (tree: Node) => {
    const siblings = tree.children;
    if (!Array.isArray(siblings)) return;

    for (let index = 0; index < siblings.length; index += 1) {
      const node = siblings[index];
      if (node.type !== "element" || node.tagName !== "h2") continue;
      if (textOf(node).trim() !== HEADING) continue;

      let next = index + 1;
      while (next < siblings.length && isBlank(siblings[next])) next += 1;
      const paragraph = siblings[next];
      if (!paragraph || paragraph.type !== "element" || paragraph.tagName !== "p") continue;

      // Astro adds heading ids after this plugin and keeps one that is already
      // there; this is the id it would have given.
      const properties = node.properties || {};
      if (!properties.id) properties.id = "the-short-answer";
      node.properties = properties;

      const aside: Node = {
        type: "element",
        tagName: "aside",
        properties: {
          className: ["short-answer"],
          "aria-labelledby": String(properties.id),
        },
        children: siblings.slice(index, next + 1),
      };
      siblings.splice(index, next + 1 - index, aside);
    }
  };
}
