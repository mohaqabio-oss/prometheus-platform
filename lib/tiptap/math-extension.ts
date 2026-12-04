import { InputRule, Node, mergeAttributes, nodeInputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { MathNodeView } from "@/components/admin/math-node-view";

export interface MathEditPayload {
  pos: number | null;
  latex: string;
  displayMode: boolean;
}

export interface MathExtensionOptions {
  onEdit?: (payload: MathEditPayload) => void;
}

export const InlineMath = Node.create<MathExtensionOptions>({
  name: "inlineMath",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return {
      onEdit: undefined,
    };
  },

  addAttributes() {
    return {
      latex: {
        default: "",
        parseHTML: (element) => {
          const attr = element.getAttribute("data-latex");
          if (attr !== null) return attr;
          const text = (element.textContent || "").trim();
          return text.replace(/^\$|\$$/g, "").trim();
        },
        renderHTML: (attributes) => ({
          "data-latex": attributes.latex || "",
        }),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'span[data-type="inline-math"]' },
      { tag: "span.math-inline[data-latex]" },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const latex = (node.attrs.latex as string) || "";
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "inline-math",
        class: "math-inline",
      }),
      `$${latex}$`,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },

  addInputRules() {
    return [
      nodeInputRule({
        find: /(?:^|[^$\\])(\$(?!\s)([^$\n]+?)(?<!\s)\$)$/,
        type: this.type,
        getAttributes: (match) => ({
          latex: (match[2] || "").trim(),
        }),
      }),
    ];
  },
});

export const BlockMath = Node.create<MathExtensionOptions>({
  name: "blockMath",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return {
      onEdit: undefined,
    };
  },

  addAttributes() {
    return {
      latex: {
        default: "",
        parseHTML: (element) => {
          const attr = element.getAttribute("data-latex");
          if (attr !== null) return attr;
          const text = (element.textContent || "").trim();
          return text.replace(/^\$\$|\$\$$/g, "").trim();
        },
        renderHTML: (attributes) => ({
          "data-latex": attributes.latex || "",
        }),
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div[data-type="block-math"]' },
      { tag: "div.math-block[data-latex]" },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const latex = (node.attrs.latex as string) || "";
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "block-math",
        class: "math-block",
      }),
      `$$${latex}$$`,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\$\$([^$\n]+?)\$\$$/,
        handler: ({ state, range, match }) => {
          const latex = (match[1] || "").trim();
          if (!latex) return;
          const { tr } = state;
          const node = this.type.create({ latex });
          const $from = tr.doc.resolve(range.from);
          const parent = $from.parent;

          if (
            parent.type.name === "paragraph" &&
            parent.textContent.trim() === match[0].trim()
          ) {
            tr.replaceWith($from.before(), $from.after(), node);
          } else {
            tr.replaceWith(range.from, range.to, node);
          }
        },
      }),
    ];
  },
});
