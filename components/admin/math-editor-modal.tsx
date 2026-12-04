"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, Sigma, AlertCircle, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateLatex } from "@/lib/katex-render";

interface MathEditorModalProps {
  isOpen: boolean;
  initialLatex: string;
  initialDisplayMode: boolean;
  isEditingExisting: boolean;
  onClose: () => void;
  onSave: (latex: string, displayMode: boolean) => void;
  onDelete?: () => void;
}

const QUICK_SNIPPETS = [
  { label: "كسر a/b", code: "\\frac{a}{b}" },
  { label: "جذر √", code: "\\sqrt{x}" },
  { label: "أس xⁿ", code: "x^{n}" },
  { label: "دليل xᵢ", code: "x_{i}" },
  { label: "مجموع Σ", code: "\\sum_{i=1}^{n} x_i" },
  { label: "تكامل ∫", code: "\\int_{a}^{b} f(x)\\,dx" },
  { label: "نهاية lim", code: "\\lim_{x \\to \\infty} f(x)" },
  { label: "مصفوفة", code: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}" },
  { label: "±", code: "\\pm" },
  { label: "≠", code: "\\neq" },
  { label: "≤", code: "\\leq" },
  { label: "≥", code: "\\geq" },
  { label: "∞", code: "\\infty" },
  { label: "α β θ", code: "\\alpha + \\beta = \\theta" },
];

export function MathEditorModal({
  isOpen,
  initialLatex,
  initialDisplayMode,
  isEditingExisting,
  onClose,
  onSave,
  onDelete,
}: MathEditorModalProps) {
  const [latex, setLatex] = useState(initialLatex);
  const [displayMode, setDisplayMode] = useState(initialDisplayMode);

  useEffect(() => {
    if (isOpen) {
      setLatex(initialLatex);
      setDisplayMode(initialDisplayMode);
    }
  }, [isOpen, initialLatex, initialDisplayMode]);

  const preview = useMemo(
    () => validateLatex(latex, displayMode),
    [latex, displayMode]
  );

  if (!isOpen) return null;

  const insertSnippet = (snippet: string) => {
    setLatex((prev) => (prev ? `${prev} ${snippet}` : snippet));
  };

  const handleConfirm = () => {
    const trimmed = latex.trim();
    if (!trimmed) return;
    onSave(trimmed, displayMode);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0D1322] border border-[#1E293B] shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B] bg-[#141C2F]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E84A0C]/15 border border-[#E84A0C]/40 flex items-center justify-center">
              <Sigma className="w-4 h-4 text-[#E84A0C]" />
            </div>
            <div>
              <h3 className="font-cairo font-bold text-base text-white">
                {isEditingExisting ? "تعديل المعادلة الرياضية" : "إدراج معادلة رياضية (LaTeX)"}
              </h3>
              <p className="text-[11px] text-[#94A3B8]">
                يمكنك أيضاً كتابة <code className="text-[#D49B4B]">$...$</code> أو{" "}
                <code className="text-[#D49B4B]">$$...$$</code> مباشرة داخل المحرر
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Display Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#94A3B8] ml-2">نمط العرض:</span>
            <button
              type="button"
              onClick={() => setDisplayMode(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                !displayMode
                  ? "bg-[#E84A0C] border-[#E84A0C] text-white"
                  : "bg-[#141C2F] border-[#1E293B] text-[#94A3B8] hover:text-white"
              }`}
            >
              معادلة مضمنة (Inline $...$)
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                displayMode
                  ? "bg-[#E84A0C] border-[#E84A0C] text-white"
                  : "bg-[#141C2F] border-[#1E293B] text-[#94A3B8] hover:text-white"
              }`}
            >
              معادلة مستقلة (Block $$...$$)
            </button>
          </div>

          {/* Quick Snippets */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-[#94A3B8] block">رموز وقوالب سريعة:</span>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {QUICK_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => insertSnippet(s.code)}
                  className="px-2.5 py-1 rounded-lg bg-[#141C2F] hover:bg-[#1E293B] border border-[#1E293B] hover:border-[#D49B4B]/50 text-[11px] font-mono text-slate-200 transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* LaTeX Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 block">
              تعبير LaTeX:
            </label>
            <textarea
              dir="ltr"
              rows={3}
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              placeholder="e.g. \int_{0}^{\infty} e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}"
              className="w-full p-3.5 rounded-xl bg-[#070B14] border border-[#1E293B] focus:border-[#E84A0C] focus:outline-none text-sm font-mono text-white placeholder:text-slate-600"
              autoFocus
            />
          </div>

          {/* Live KaTeX Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">المعاينة المباشرة (KaTeX):</span>
              {preview.error && (
                <span className="text-[11px] text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>تحقق من صيغة LaTeX</span>
                </span>
              )}
            </div>
            <div
              dir="ltr"
              className="min-h-[84px] p-4 rounded-xl bg-[#FCFBF9] text-stone-900 border border-stone-300 flex items-center justify-center overflow-x-auto"
            >
              {preview.html ? (
                <div
                  className={displayMode ? "w-full text-center" : ""}
                  dangerouslySetInnerHTML={{ __html: preview.html }}
                />
              ) : (
                <span className="text-xs text-stone-400 font-sans">
                  ستظهر معاينة المعادلة هنا...
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#1E293B] bg-[#141C2F]">
          <div>
            {isEditingExisting && onDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onDelete}
                className="gap-1.5 text-xs rounded-xl border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف المعادلة</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs rounded-xl border-[#1E293B] text-slate-300 hover:text-white"
            >
              إلغاء
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!latex.trim()}
              onClick={handleConfirm}
              className="gap-1.5 text-xs rounded-xl bg-[#E84A0C] hover:bg-[#D03E06] text-white font-bold px-5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isEditingExisting ? "تحديث المعادلة" : "إدراج المعادلة"}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
