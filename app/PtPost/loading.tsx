import React from "react";

export default function PrometheusPostLoading() {
  return (
    <div className="py-12 sm:py-20 container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl space-y-16 animate-pulse">
      
      {/* 1. Official Newspaper Masthead Skeleton */}
      <div className="text-center space-y-4 border-b border-stone-800 pb-10">
        <div className="flex flex-wrap items-center justify-between pb-3 border-b border-stone-800">
          <div className="w-32 h-4 bg-stone-800/80 rounded" />
          <div className="w-40 h-4 bg-stone-800/80 rounded" />
          <div className="w-32 h-4 bg-stone-800/80 rounded" />
        </div>

        <div className="border-y-2 border-stone-800/80 py-10 my-3 bg-[#0D1322]/60 rounded-2xl flex flex-col items-center justify-center space-y-4">
          <div className="w-72 sm:w-96 h-12 bg-stone-800/90 rounded-lg" />
          <div className="w-48 sm:w-64 h-4 bg-stone-800/60 rounded" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 pt-2">
          <div className="w-28 h-4 bg-stone-800/60 rounded" />
          <div className="w-36 h-4 bg-stone-800/60 rounded" />
          <div className="w-28 h-4 bg-stone-800/60 rounded" />
        </div>
      </div>

      {/* 2. Metrics Highlights Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-6 bg-[#0D1322]/70 border border-white/5 rounded-2xl flex flex-col items-center justify-center space-y-2"
          >
            <div className="w-16 h-8 bg-stone-800 rounded-lg" />
            <div className="w-24 h-3 bg-stone-800/60 rounded" />
          </div>
        ))}
      </div>

      {/* 3. Articles Grid Skeleton */}
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-2">
            <div className="w-24 h-5 bg-[#E84A0C]/20 rounded-full" />
            <div className="w-56 h-7 bg-stone-800 rounded-lg" />
            <div className="w-80 h-4 bg-stone-800/60 rounded" />
          </div>
          <div className="w-28 h-8 bg-stone-800/70 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-6 bg-[#0D1322]/80 border border-white/5 rounded-2xl flex flex-col justify-between space-y-5 h-64"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="w-20 h-5 bg-stone-800 rounded-full" />
                  <div className="w-16 h-3 bg-stone-800/50 rounded" />
                </div>
                <div className="w-full h-6 bg-stone-800 rounded-md" />
                <div className="w-3/4 h-4 bg-stone-800/60 rounded" />
                <div className="w-5/6 h-3 bg-stone-800/40 rounded" />
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                <div className="w-24 h-4 bg-stone-800/50 rounded" />
                <div className="w-16 h-4 bg-stone-800/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
