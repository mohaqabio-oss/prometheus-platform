"use client";

import React, { useMemo } from "react";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { renderLatexToHtml } from "@/lib/katex-render";

export function MathNodeView({
  node,
  extension,
  getPos,
  selected,
}: NodeViewProps) {
  const latex = (node.attrs?.latex as string) || "";
  const isBlock = node.type.name === "blockMath";

  const renderedHtml = useMemo(() => {
    if (!latex.trim()) return "";
    return renderLatexToHtml(latex, isBlock);
  }, [latex, isBlock]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const onEdit = extension.options?.onEdit;
    if (typeof onEdit === "function") {
      const pos = typeof getPos === "function" ? getPos() : null;
      onEdit({
        pos: typeof pos === "number" ? pos : null,
        latex,
        displayMode: isBlock,
      });
    }
  };

  return (
    <NodeViewWrapper
      as={isBlock ? "div" : "span"}
      dir="ltr"
      contentEditable={false}
      onClick={handleClick}
      title="انقر لتعديل المعادلة"
      className={`${
        isBlock ? "tiptap-math-block" : "tiptap-math-inline"
      } ${selected ? "ring-2 ring-[#E84A0C]" : ""}`}
    >
      {renderedHtml ? (
        <span
          className="pointer-events-none select-none"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      ) : (
        <span className="text-xs font-mono text-amber-300 px-1">
          {isBlock ? "$$ ... $$" : "$ ... $"}
        </span>
      )}
    </NodeViewWrapper>
  );
}
