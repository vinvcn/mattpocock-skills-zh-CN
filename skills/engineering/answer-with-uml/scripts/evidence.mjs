// Generate only escaped source and highlight.js spans. Never reuse markup from a patched page.
import hl from "../vendor/highlight/highlight.cjs";
import { basename, extname } from "node:path";

const aliases = {
  mjs: "javascript",
  cjs: "javascript",
  mts: "typescript",
  cts: "typescript",
  zsh: "bash",
  vue: "xml",
  svelte: "xml",
  properties: "ini",
  h: "c",
  hpp: "cpp",
  pyi: "python",
  ps1: "powershell",
};

export function highlightEvidence({ path, content }) {
  const file = basename(path).toLowerCase();
  const ext = extname(file).slice(1);
  const language = /^dockerfile(?:\.|$)/.test(file)
    ? "dockerfile"
    : Object.hasOwn(aliases, ext)
      ? aliases[ext]
      : ext;
  if (language && /^[a-z0-9]+$/.test(language) && hl.getLanguage(language)) {
    try {
      const result = hl.highlight(content, { language, ignoreIllegals: true });
      if (!result.errorRaised) return { name: hl.getLanguage(language).name, html: result.value };
    } catch {
      // An unsupported or incomplete excerpt must never prevent a document from rendering.
    }
  }
  return {
    name: "纯文本",
    html: content.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"),
  };
}
