// Shared by check, render and patch. Coordinates are resolved by the browser after layout.
import { readFileSync } from "node:fs";

const asset = (name) => readFileSync(new URL(name, import.meta.url), "utf8").replace(/\r\n?/g, "\n");
const [page, chapter] = asset("reader.html").split("<!-- chapter -->");
export const readerCss = asset("reader.css");
export const readerScript = asset("reader.js");

// Fill only known template slots, once. User text is escaped or rendered as sanitized Markdown.
function fill(template, slots) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(slots, key)) throw new Error("Missing reader slot " + key);
    return slots[key];
  });
}

export function renderReader(doc, rendered, markdown, escape) {
  function prose(block) {
    if (block.type === "markdown") return markdown(block.text);
    if (block.type === "code")
      return '<pre class="source"><code>' + escape(block.text) + "</code></pre>";
    return "";
  }
  const links = [],
    chapters = [];
  for (const panel of doc.panels) {
    const sections = [];
    let pending = "";
    for (const block of panel.blocks) {
      if (block.type !== "diagram") {
        pending += prose(block);
        continue;
      }
      const id = escape(block.id),
        title = escape(panel.title);
      const diagram = rendered.get(block.id);
      if (!diagram) throw new Error("No rendered SVG for " + block.id);
      links.push('<a class="jump" data-view="' + id + '" href="#story-' + id + '">' + title + "</a>");
      sections.push({ id, title, panel: escape(panel.id), lead: pending, svg: diagram.svg, after: "" });
      pending = "";
    }
    if (pending) {
      const after = '<div class="commentary intro-md">' + pending + "</div>";
      if (sections.length) sections.at(-1).after = after;
      else chapters.push(after);
    }
    for (const section of sections) chapters.push(fill(chapter, section));
  }
  return fill(page, {
    title: escape(doc.meta.title),
    intro: doc.intro.map(prose).join(""),
    links: links.join(""),
    chapters: chapters.join("\n"),
  });
}

function withoutColorKey(text) {
  return text?.replace(/^\s*(?:<b>)?(?:配色|颜色)图例(?:<\/b>)?\s*$[^]*/m, "").trimEnd();
}

function legacyNotes(source) {
  const notes = new Map();
  let note;
  for (const line of (withoutColorKey(source) || "").split("\n")) {
    const heading = line.trim().match(/^<b>(C\d+)\s+(.+?)<\/b>$/);
    if (heading) {
      note = { key: heading[1], title: heading[2], body: "" };
      notes.set(note.key, note);
    } else if (note && line.trim()) {
      note.body += line.trim();
    }
  }
  return notes;
}

// Resolve labels in the actual normalized SVG, ignoring the text column in older drafts.
// A bare C1 is the link destination. Parenthesized (C1) references only highlight.
function readTargets(svg) {
  const ids = new Map();
  const content = svg.replace(/<g class="diagram-explanation"[^]*?<\/g>/, "");
  for (const [, label] of content.matchAll(/<text\b[^>]*>([^]*?)<\/text>/g)) {
    const text = label.replace(/<[^>]+>/g, "");
    for (const match of text.matchAll(/\bC\d+\b/g)) {
      const key = match[0],
        i = match.index;
      const secondary = text[i - 1] === "(" && text[i + key.length] === ")";
      ids.set(key, (ids.get(key) || 0) + (secondary ? 0 : 1));
    }
  }
  return ids;
}

function descriptionKind(source) {
  if (/^\s*component\s+/m.test(source)) return "组件图";
  if (/^\s*usecase\s+/m.test(source)) return "用例图";
  if (/^\s*(node|artifact|device)\s+/m.test(source)) return "部署图";
}

// The explicit format opts a panel into validation. Older unnumbered claims remain readable.
export function indexStories(doc, rendered, DiagnosticError) {
  return doc.panels.flatMap((panel) => {
    const notes = new Map(),
      explicit = new Set(),
      plain = [];
    const targets = panel.diagrams.map((d) => readTargets(rendered.get(d.id).svg));
    for (const d of panel.diagrams) {
      for (const [key, note] of legacyNotes(d.explanation)) notes.set(key, note);
    }
    const claims = doc.claims?.find((g) => g.panelId === panel.id)?.claims || panel.claims;
    function fail(message, d = panel, line = d.line) {
      throw new DiagnosticError(message, {
        diagramId: d.id,
        line,
        hint: "核对图中可见的 C 编号，以及对应的 reading 和 status。",
      });
    }
    const readings = panel.blocks.filter((b) => b.key === "reading");
    for (const block of readings) {
      if (/^C\d+\b.*[｜|]/.test(block.value) && !claims.some((c) => c.reading === block.value)) {
        fail("图文说明缺少 status", panel, block.line);
      }
    }
    for (const claim of claims) {
      const match = claim.reading.match(/^(C\d+)\b\s*[·:：-]?\s*(.*)$/);
      if (!match) {
        plain.push(claim.reading);
        continue;
      }
      const [, key, content] = match;
      const split = content.match(/^(.*?)[｜|](.*)$/);
      if (split) {
        const line = readings.findLast((b) => b.value === claim.reading)?.line;
        if (!split[1].trim() || !split[2].trim()) fail("请填写标题和说明 " + key, panel, line);
        if (explicit.has(key)) fail("重复的图文说明 " + key, panel, line);
        if (!targets.some((t) => t.has(key))) fail("图中缺少结论编号 " + key, panel, line);
        explicit.add(key);
        notes.set(key, { key, title: split[1].trim(), body: split[2].trim(), status: claim.status });
      } else if (!notes.has(key)) {
        notes.set(key, { key, title: "", body: content, status: claim.status });
      }
    }
    if (!claims.length && panel.reading) plain.push(panel.reading);
    const line =
      panel.blocks
        .find((b) => b.type === "markdown" && b.text.trim())
        ?.text.trim()
        .split("\n")[0] || "";
    const context = line.replace(/[*#\x60]/g, "");
    const statuses = claims.map((c) => c.status);
    const status =
      statuses.length && statuses.every((s) => s === "fact")
        ? "fact"
        : statuses.includes("proposal")
          ? "proposal"
          : panel.status;
    return panel.diagrams.map((d, i) => {
      const ids = targets[i];
      if (explicit.size) {
        for (const [key, count] of ids) {
          if (!notes.has(key)) fail("缺少对应的 reading " + key, d);
          if (explicit.has(key) && count !== 1)
            fail(key + " 需要一个主位置，其他位置请用 (" + key + ")", d);
        }
      }
      const heading = context.split(/[。！？]/)[0];
      return {
        id: d.id,
        status,
        context,
        kind: descriptionKind(d.source),
        heading: /分组|边界/.test(heading) ? heading : undefined,
        notes: [...notes.values()].filter((note) => panel.diagrams.length === 1 || ids.has(note.key)),
        plain,
        verify: panel.verify,
      };
    });
  });
}
