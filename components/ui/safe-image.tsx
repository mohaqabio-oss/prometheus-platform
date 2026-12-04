"use client";

import React, { useState } from "react";
import { FolderGit2, FileText, ImageOff, GraduationCap, Building2 } from "lucide-react";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackType?: "project" | "article" | "partner" | "general";
  fallbackClassName?: string;
}

function normalizeSrc(src?: string | null): string {
  if (!src || typeof src !== "string") return "";
  const trimmed = src.trim();
  if (!trimmed) return "";
  if (/^(https?:|\/\/|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("/public/uploads/")) {
    return trimmed.slice(7);
  }
  if (trimmed.startsWith("public/uploads/")) {
    return `/${trimmed.slice(7)}`;
  }
  if (trimmed.startsWith("uploads/")) {
    return `/${trimmed}`;
  }
  if (trimmed.startsWith("./uploads/")) {
    return `/${trimmed.slice(2)}`;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
}

export function SafeImage({
  src,
  alt = "",
  className = "w-full h-full object-cover",
  fallbackType = "general",
  fallbackClassName,
  ...props
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const normalizedSrc = normalizeSrc(src);

  // Reset error state when src changes
  React.useEffect(() => {
    setHasError(false);
  }, [src]);

  // If no src or image loading error occurred, display the fallback UI
  if (!normalizedSrc || hasError) {
    const containerClasses = fallbackClassName || `${className} flex flex-col items-center justify-center bg-gradient-to-br from-[#1A2B4A]/80 via-[#0D1322] to-[#080C16] text-[#6B7280] p-4 select-none`;

    switch (fallbackType) {
      case "project":
        return (
          <div className={containerClasses}>
            <FolderGit2 className="w-10 h-10 text-[#6B7280]/40 mb-1" />
            <span className="text-[10px] font-mono text-stone-400">مشروع بروميثيوس</span>
          </div>
        );
      case "article":
        return (
          <div className={containerClasses}>
            <FileText className="w-10 h-10 text-[#6B7280]/40 mb-1" />
            <span className="text-[10px] font-mono text-stone-400">مجلة بروميثيوس</span>
          </div>
        );
      case "partner":
        return (
          <div className={containerClasses}>
            <Building2 className="w-6 h-6 text-[#6B7280]/40 mb-1" />
            <span className="text-[9px] font-mono text-stone-500 line-clamp-1">{alt || "شريك"}</span>
          </div>
        );
      default:
        return (
          <div className={containerClasses}>
            <ImageOff className="w-8 h-8 text-[#6B7280]/30" />
          </div>
        );
    }
  }

  return (
    <img
      src={normalizedSrc}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
      {...props}
    />
  );
}
