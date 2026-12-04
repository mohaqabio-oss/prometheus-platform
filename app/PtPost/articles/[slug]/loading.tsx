import React from "react";

export default function SingleArticleLoading() {
  return (
    <div className="py-12 sm:py-20 container mx-auto px-4 sm:px-6 md:px-8 max-w-5xl space-y-12 animate-pulse">
      
      {/* Newspaper Masthead Skeleton */}
      <div className="border-b border-stone-800 pb-8 text-center space-y-4">
        <div className="flex justify-between items-center text-xs pb-2 border-b border-stone-800">
          <div className="w-28 h-4 bg-stone-800 rounded" />
          <div className="w-36 h-4 bg-stone-800 rounded" />
          <div className="w-28 h-4 bg-stone-800 rounded" />
        </div>
        <div className="w-64 sm:w-80 h-10 bg-stone-800/80 mx-auto rounded-lg" />
        <div className="w-48 h-3 bg-stone-800/50 mx-auto rounded" />
      </div>

      {/* Article Header Skeleton */}
      <div className="space-y-6">
        <div className="w-28 h-6 bg-[#E84A0C]/20 rounded-md" />
        <div className="w-full h-12 bg-stone-800 rounded-lg" />
        <div className="w-3/4 h-10 bg-stone-800 rounded-lg" />
        <div className="w-full h-20 bg-stone-800/40 rounded-xl" />

        {/* Authors Info */}
        <div className="flex items-center gap-4 pt-4 border-t border-white/10">
          <div className="w-12 h-12 bg-stone-800 rounded-full" />
          <div className="space-y-2">
            <div className="w-32 h-4 bg-stone-800 rounded" />
            <div className="w-24 h-3 bg-stone-800/50 rounded" />
          </div>
        </div>
      </div>

      {/* Article Body Paragraph Skeletons */}
      <div className="space-y-4 pt-6">
        <div className="w-full h-4 bg-stone-800/60 rounded" />
        <div className="w-full h-4 bg-stone-800/60 rounded" />
        <div className="w-5/6 h-4 bg-stone-800/60 rounded" />
        <div className="w-full h-4 bg-stone-800/60 rounded" />
        <div className="w-4/5 h-4 bg-stone-800/60 rounded" />
        <div className="w-full h-48 bg-stone-800/40 rounded-2xl my-6" />
        <div className="w-full h-4 bg-stone-800/60 rounded" />
        <div className="w-11/12 h-4 bg-stone-800/60 rounded" />
      </div>

    </div>
  );
}
