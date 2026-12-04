import katex from "katex";

const HTML_ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(
    /&(?:amp|lt|gt|quot|#39|#x27|nbsp|#\d+|#x[0-9a-fA-F]+);/g,
    (entity) => {
      if (entity in HTML_ENTITY_MAP) return HTML_ENTITY_MAP[entity];
      if (entity.startsWith("&#x") || entity.startsWith("&#X")) {
        const code = parseInt(entity.slice(3, -1), 16);
        return Number.isNaN(code) ? entity : String.fromCodePoint(code);
      }
      if (entity.startsWith("&#")) {
        const code = parseInt(entity.slice(2, -1), 10);
        return Number.isNaN(code) ? entity : String.fromCodePoint(code);
      }
      return entity;
    }
  );
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderLatexToHtml(
  latex: string,
  displayMode: boolean
): string {
  const trimmed = latex.trim();
  if (!trimmed) return "";

  return katex.renderToString(trimmed, {
    displayMode,
    throwOnError: false,
    strict: false,
  });
}

export function validateLatex(
  latex: string,
  displayMode: boolean
): { html: string; error: string | null } {
  const trimmed = latex.trim();
  if (!trimmed) {
    return { html: "", error: null };
  }

  try {
    const html = katex.renderToString(trimmed, {
      displayMode,
      throwOnError: true,
      strict: false,
    });
    return { html, error: null };
  } catch (err: any) {
    return {
      html: renderLatexToHtml(trimmed, displayMode),
      error: err?.message || "صيغة LaTeX غير صالحة",
    };
  }
}

function extractLatexAttr(attrs: string, fallbackInner: string): string {
  const match = attrs.match(/\bdata-latex=(?:"([^"]*)"|'([^']*)')/i);
  if (match) {
    return decodeHtmlEntities(match[1] ?? match[2] ?? "");
  }
  const stripped = decodeHtmlEntities(fallbackInner.replace(/<[^>]+>/g, "")).trim();
  return stripped.replace(/^\$\$|\$\$$/g, "").replace(/^\$|\$$/g, "").trim();
}

function renderDelimitersInText(text: string): string {
  if (!text.includes("$")) return text;

  const blockPlaceholders: string[] = [];

  // 1. Replace display math $$...$$ first
  let out = text.replace(
    /(?<!\\)\$\$([\s\S]+?)(?<!\\)\$\$/g,
    (fullMatch, inner: string) => {
      const latex = decodeHtmlEntities(inner).trim();
      if (!latex) return fullMatch;
      const rendered = renderLatexToHtml(latex, true);
      const token = `%%KATEX_BLK_${blockPlaceholders.length}%%`;
      blockPlaceholders.push(`<span class="math-block">${rendered}</span>`);
      return token;
    }
  );

  // 2. Replace inline math $...$ (avoid matching currency like $50 and $100)
  out = out.replace(
    /(?<!\\)\$(?!\s)([^$\n]+?)(?<!\\)(?<!\s)\$(?!\d)/g,
    (fullMatch, inner: string) => {
      const latex = decodeHtmlEntities(inner).trim();
      if (!latex) return fullMatch;
      const rendered = renderLatexToHtml(latex, false);
      return `<span class="math-inline">${rendered}</span>`;
    }
  );

  // Restore display math placeholders
  if (blockPlaceholders.length > 0) {
    out = out.replace(
      /%%KATEX_BLK_(\d+)%%/g,
      (_, idx) => blockPlaceholders[Number(idx)] ?? ""
    );
  }

  return out;
}

/**
 * Renders both saved TipTap math nodes (`span[data-type="inline-math"]` /
 * `div[data-type="block-math"]`) and legacy raw `$...$` / `$$...$$` delimiters
 * in HTML or plain-text article content into KaTeX HTML.
 */
export function renderArticleContentWithMath(content: string): string {
  if (!content) return "";

  if (!content.includes("<")) {
    return content
      .split("\n\n")
      .map((paragraph) => {
        const rendered = renderDelimitersInText(escapeHtml(paragraph));
        return `<p class="leading-[2.2] !text-stone-900">${rendered}</p>`;
      })
      .join("");
  }

  const nodePlaceholders: string[] = [];

  // 1. Render saved TipTap block math nodes
  let processed = content.replace(
    /<div\b([^>]*\bdata-type=(?:"block-math"|'block-math')[^>]*)>([\s\S]*?)<\/div>/gi,
    (_, attrs: string, inner: string) => {
      const latex = extractLatexAttr(attrs, inner);
      const rendered = renderLatexToHtml(latex, true);
      const token = `%%KATEX_NODE_${nodePlaceholders.length}%%`;
      nodePlaceholders.push(
        `<div data-type="block-math" data-latex="${escapeHtml(latex)}" class="math-block">${rendered}</div>`
      );
      return token;
    }
  );

  // 2. Render saved TipTap inline math nodes
  processed = processed.replace(
    /<span\b([^>]*\bdata-type=(?:"inline-math"|'inline-math')[^>]*)>([\s\S]*?)<\/span>/gi,
    (_, attrs: string, inner: string) => {
      const latex = extractLatexAttr(attrs, inner);
      const rendered = renderLatexToHtml(latex, false);
      const token = `%%KATEX_NODE_${nodePlaceholders.length}%%`;
      nodePlaceholders.push(
        `<span data-type="inline-math" data-latex="${escapeHtml(latex)}" class="math-inline">${rendered}</span>`
      );
      return token;
    }
  );

  // 3. Render raw $...$ and $$...$$ in text segments outside tags and code/pre/script/style
  const parts = processed.split(/(<[^>]+>)/g);
  let skipDepth = 0;

  const transformedParts = parts.map((part) => {
    if (!part) return part;

    if (part.startsWith("<") && part.endsWith(">")) {
      const tagMatch = part.match(/^<\s*(\/?)\s*([a-zA-Z0-9-]+)/);
      if (tagMatch) {
        const isClosing = tagMatch[1] === "/";
        const tagName = tagMatch[2].toLowerCase();
        const isSelfClosing = part.endsWith("/>");
        if (
          tagName === "code" ||
          tagName === "pre" ||
          tagName === "script" ||
          tagName === "style" ||
          tagName === "textarea"
        ) {
          if (isClosing) {
            skipDepth = Math.max(0, skipDepth - 1);
          } else if (!isSelfClosing) {
            skipDepth += 1;
          }
        }
      }
      return part;
    }

    if (skipDepth > 0 || !part.includes("$")) {
      return part;
    }

    return renderDelimitersInText(part);
  });

  let result = transformedParts.join("");

  if (nodePlaceholders.length > 0) {
    result = result.replace(
      /%%KATEX_NODE_(\d+)%%/g,
      (_, idx) => nodePlaceholders[Number(idx)] ?? ""
    );
  }

  return result;
}
