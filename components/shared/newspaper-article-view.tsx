"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { getArticlePublicUrl } from "@/lib/routes";
import { SafeImage } from "@/components/ui/safe-image";
import { renderArticleContentWithMath } from "@/lib/katex-render";
import {
  ArrowLeft,
  Clock,
  Calendar,
  Users,
  Newspaper,
  Flame,
  Building2,
  UserPlus,
} from "lucide-react";

interface NewspaperArticleViewProps {
  article: any;
  latestArticles?: any[];
  backLinkHref?: string;
  backLinkLabel?: string;
}

export function NewspaperArticleView({
  article,
  latestArticles = [],
  backLinkHref = "/blog",
  backLinkLabel = "العودة إلى الصفحة الرئيسية",
}: NewspaperArticleViewProps) {
  const memberContributors = (article.memberRoles || []).map((mr: any) => ({
    id: mr.member?.id || mr.memberId,
    memberId: mr.member?.id || mr.memberId,
    fullName: mr.member?.fullName || "عضو فريق بروميثيوس",
    title: mr.roleName || mr.member?.title || "مؤلف مشارك",
    departmentName: mr.member?.departmentName || "فريق بروميثيوس",
    avatarUrl: mr.member?.avatarUrl || mr.member?.profileImage,
    bio: mr.member?.bio,
    isMember: true,
  }));

  const externalCoAuthors = (article.authors || []).map((au: any) => ({
    id: au.id,
    fullName: au.name,
    title: au.role || "مؤلف مشارك",
    departmentName: "مساهم خارجي",
    avatarUrl: null,
    bio: null,
    isMember: false,
  }));

  const combinedContributors = [...memberContributors, ...externalCoAuthors];

  const authorsList =
    combinedContributors.length > 0
      ? combinedContributors
      : article.guestAuthors && article.guestAuthors.length > 0
      ? article.guestAuthors.map((g: string, idx: number) => ({
          id: `guest-${idx}`,
          fullName: g,
          title: "مؤلف ضيف / مساهم خارجي",
          departmentName: "مساهم خارجي",
          avatarUrl: null,
          bio: null,
          isMember: false,
        }))
      : article.author
      ? [
          {
            id: article.author.id,
            fullName: article.author.fullName || article.author.name || "محرر بروميثيوس",
            title: "ناشر معتمد",
            departmentName: "إدارة التحرير",
            avatarUrl: article.author.image || article.author.avatarUrl,
            bio: "المشرف على النشر والتحرير في منصة بروميثيوس.",
            isMember: false,
          },
        ]
      : [
          {
            id: "default-author",
            fullName: article.authorName || "محرر بروميثيوس",
            title: "عضو الهيئة التحريرية",
            departmentName: "البحث والتحرير",
            avatarUrl: null,
            bio: "عضو فاعل ومساهم في إعداد المنشورات والبحوث لدى فريق بروميثيوس التطوعي.",
            isMember: false,
          },
        ];

  const currentDateFormatted = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  const renderedContentHtml = useMemo(
    () => renderArticleContentWithMath(article.content || ""),
    [article.content]
  );

  useEffect(() => {
    // Hide missing images in article body so Safari/iPad doesn't show blue [?] icons
    const handleBrokenImages = () => {
      const images = document.querySelectorAll(".article-body img");
      images.forEach((img) => {
        const imageElement = img as HTMLImageElement;
        imageElement.onerror = () => {
          imageElement.style.display = "none";
        };
        if (imageElement.complete && imageElement.naturalWidth === 0) {
          imageElement.style.display = "none";
        }
      });
    };
    handleBrokenImages();
  }, [article.content]);

  // Resolve cover image from either coverImage or image
  const rawCoverUrl = article?.coverImage || article?.image;
  console.log("Article cover URL:", article?.coverImage || article?.image);

  let coverUrl = rawCoverUrl;
  if (coverUrl && typeof coverUrl === "string") {
    const trimmed = coverUrl.trim();
    if (/^(https?:|\/\/|data:|blob:)/i.test(trimmed)) {
      coverUrl = trimmed;
    } else if (trimmed.startsWith("/public/uploads/")) {
      coverUrl = trimmed.slice(7);
    } else if (trimmed.startsWith("public/uploads/")) {
      coverUrl = `/${trimmed.slice(7)}`;
    } else if (trimmed.startsWith("uploads/")) {
      coverUrl = `/${trimmed}`;
    } else if (trimmed.startsWith("./uploads/")) {
      coverUrl = `/${trimmed.slice(2)}`;
    } else if (trimmed.startsWith("/")) {
      coverUrl = trimmed;
    } else {
      coverUrl = `/${trimmed}`;
    }
  } else {
    coverUrl = null;
  }

  return (
    <article className="py-10 sm:py-16 bg-[#FCFBF9] min-h-screen !text-stone-900 animate-fade-in font-sans selection:bg-red-200 selection:!text-red-900">
      
      {/* Google Fonts for Classic Newspaper Typography */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-7xl">

        {/* Top Navigation Bar */}
        <div className="mb-8 flex items-center justify-between border-b border-stone-200 pb-4">
          <Link href={backLinkHref} prefetch={false}>
            <Button variant="ghost" size="sm" className="gap-2 !text-stone-700 hover:!text-black hover:bg-stone-200/50 transition-colors">
              <ArrowLeft className="w-4 h-4 !text-[#E84A0C]" />
              <span className="font-semibold">{backLinkLabel}</span>
            </Button>
          </Link>

          <span className="text-[11px] font-mono !text-stone-600 uppercase tracking-widest hidden sm:inline-block font-bold">
            The Prometheus Post • Academic & Technology Chronicle
          </span>
        </div>

        {/* Classic Editorial Newspaper Masthead */}
        <header className="mb-12 text-center">
          <div className="flex flex-wrap items-center justify-between text-[11px] font-mono uppercase tracking-widest !text-stone-700 pb-2 border-b-2 border-black font-bold">
            <span>VOL. 1 • FIRST EDITION</span>
            <span>{currentDateFormatted}</span>
            <span>INTERNATIONAL EDITION • FREE OPEN ACCESS</span>
          </div>

          <div className="py-8 my-1 bg-transparent">
            <h1 className="font-['Playfair_Display',serif] text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight !text-black select-none">
              THE PROMETHEUS POST
            </h1>
            <p className="text-xs font-mono tracking-widest !text-red-800 uppercase mt-3 font-bold">
              The Official Journal & Technology Chronicle of Prometheus Platform
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between text-[10px] font-mono uppercase tracking-widest !text-stone-700 pt-2 border-t-2 border-black font-bold">
            <span>{article.type === "ACADEMIC" ? "مراجعة وتحرير علمي مستقل" : "EDITORIAL & ESSAYS"}</span>
            <span>ATHENS & RIYADH</span>
            <span>OPEN ACCESS • CC BY 4.0</span>
          </div>
        </header>

        {/* Main Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

          {/* Article Main Body Column */}
          <main className="lg:col-span-8 space-y-10">

            <div className="border-b border-stone-300 pb-8">
              <span className="bg-red-800 !text-white px-3 py-1 text-[11px] uppercase font-bold tracking-widest inline-block font-mono mb-6 shadow-sm">
                {article.category?.name || (article.type === "ACADEMIC" ? "FEATURED ACADEMIC JOURNAL" : "PUBLIC ESSAY & CHRONICLE")}
              </span>

              <h1 className="font-['Playfair_Display',serif] text-3xl sm:text-5xl lg:text-6xl leading-[1.15] font-black !text-black tracking-tight mb-6">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="font-['Merriweather',serif] italic text-lg sm:text-xl !text-stone-800 leading-relaxed border-l-4 border-red-800 pl-5 py-2 mb-8 bg-stone-100/50">
                  {article.excerpt}
                </p>
              )}

              {/* Author & Publication Metadata */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono !text-stone-600 font-bold">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2 space-x-reverse overflow-hidden">
                    {authorsList.map((au: any, index: number) => (
                      au.isMember && au.memberId ? (
                        <Link key={au.id || index} href={`/members/${au.memberId}`} prefetch={false} title={au.fullName}>
                          <Avatar
                            src={au.avatarUrl || au.profileImage}
                            name={au.fullName || au.name}
                            size="sm"
                            className="ring-2 ring-[#FCFBF9] hover:scale-105 transition-transform"
                          />
                        </Link>
                      ) : (
                        <Avatar
                          key={au.id || index}
                          src={au.avatarUrl || au.profileImage}
                          name={au.fullName || au.name}
                          size="sm"
                          className="ring-2 ring-[#FCFBF9]"
                        />
                      )
                    ))}
                  </div>
                  <div>
                    <span>BY </span>
                    <strong className="!text-black font-bold uppercase tracking-wider">
                      {authorsList.map((au: any, idx: number) => (
                        <React.Fragment key={au.id || idx}>
                          {idx > 0 && " & "}
                          {au.isMember && au.memberId ? (
                            <Link href={`/members/${au.memberId}`} prefetch={false} className="hover:text-red-800 hover:underline">
                              {au.fullName || au.name}
                            </Link>
                          ) : (
                            <span>{au.fullName || au.name}</span>
                          )}
                        </React.Fragment>
                      ))}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 !text-red-800" />
                    {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString("ar-SA") : "2026"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 !text-red-800" />
                    {article.readTime || "5 MIN READ"}
                  </span>
                </div>
              </div>
            </div>

            {/* Cover Image / Figure */}
            <figure className="mb-10">
              <div className="border border-stone-300 bg-white p-1 shadow-sm overflow-hidden">
                <SafeImage
                  src={coverUrl}
                  alt={article.title}
                  fallbackType="article"
                  fallbackClassName="w-full h-64 sm:h-80 md:h-96 flex flex-col items-center justify-center bg-gradient-to-br from-[#1A2B4A]/80 via-[#0D1322] to-[#080C16] text-[#6B7280] p-4 select-none"
                  className="w-full h-auto max-h-[550px] object-cover grayscale-[15%] contrast-[1.05]"
                />
              </div>
              <figcaption className="mt-3 text-[11px] font-mono !text-stone-600 flex justify-between items-center border-b border-stone-200 pb-3 font-bold">
                <span>FIGURE 1.0 — OFFICIAL PUBLICATION GRAPHIC</span>
                <span>PROMETHEUS MEDIA ARCHIVE</span>
              </figcaption>
            </figure>

            {/* Article Prose HTML Body */}
            <div className="article-body font-['Merriweather',serif] !text-stone-900 leading-relaxed text-base sm:text-lg space-y-6">
              {article.content && article.content.includes("<") ? (
                <div
                  className="prose prose-stone max-w-none prose-lg [&_p]:leading-[2.2] [&_p]:!text-stone-900 [&_h1]:!text-black [&_h2]:!text-black [&_h3]:!text-black [&_h4]:!text-black [&_strong]:!text-black [&_li]:!text-stone-900 [&_img]:border [&_img]:border-stone-300 [&_img]:p-1 [&_img]:my-8 [&_blockquote]:border-l-4 [&_blockquote]:border-red-800 [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:bg-stone-100/50 [&_blockquote]:py-2 [&_h2]:font-['Playfair_Display',serif] [&_h2]:text-3xl [&_h2]:mt-10 [&_h3]:font-['Playfair_Display',serif] [&_h3]:text-2xl"
                  dangerouslySetInnerHTML={{ __html: renderedContentHtml }}
                />
              ) : (
                <div
                  className="space-y-6"
                  dangerouslySetInnerHTML={{ __html: renderedContentHtml }}
                />
              )}
            </div>

            {/* Sources & References Box */}
            {article.sources && article.sources.length > 0 && (
              <div className="sources-box mt-12 p-6 bg-stone-100 border border-stone-300 space-y-4">
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold !text-black flex items-center gap-2 border-b border-stone-300 pb-2">
                  <span>المصادر والمراجع</span>
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-xs font-mono text-stone-800">
                  {article.sources.map((src: string, i: number) => (
                    <li key={i} className="break-all">
                      {src.startsWith("http") ? (
                        <a href={src} target="_blank" rel="noopener noreferrer" className="text-red-800 hover:underline">{src}</a>
                      ) : src}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* About the Authors */}
            <div className="pt-10 mt-10 border-t-4 border-black space-y-6">
              <h3 className="font-['Playfair_Display',serif] text-2xl font-black uppercase tracking-wider !text-black flex items-center gap-2">
                <Users className="w-5 h-5 !text-red-800" />
                <span>فريق العمل والمؤلفون المشاركون • ABOUT THE AUTHORS</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {authorsList.map((author: any, index: number) => (
                  <Card
                    key={author.id || index}
                    className="p-6 bg-white border border-stone-300 rounded-none shadow-sm space-y-4 hover:border-black transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {author.isMember && author.memberId ? (
                        <Link href={`/members/${author.memberId}`} prefetch={false}>
                          <Avatar
                            src={author.avatarUrl || author.profileImage}
                            name={author.fullName || author.name}
                            size="md"
                            className="rounded-none border border-stone-300 hover:opacity-90"
                          />
                        </Link>
                      ) : (
                        <Avatar
                          src={author.avatarUrl || author.profileImage}
                          name={author.fullName || author.name}
                          size="md"
                          className="rounded-none border border-stone-300"
                        />
                      )}
                      <div className="space-y-1">
                        <h4 className="font-['Playfair_Display',serif] text-lg font-bold !text-black">
                          {author.isMember && author.memberId ? (
                            <Link href={`/members/${author.memberId}`} prefetch={false} className="hover:text-red-800 hover:underline">
                              {author.fullName || author.name}
                            </Link>
                          ) : (
                            author.fullName || author.name
                          )}
                        </h4>
                        <p className="text-[11px] font-mono !text-red-800 uppercase font-bold">
                          {author.title || "PROMETHEUS CONTRIBUTOR"}
                        </p>
                        <p className="text-[11px] font-mono !text-stone-600 font-bold">
                          {author.departmentName || "General Department"}
                        </p>
                      </div>
                    </div>

                    {author.bio && (
                      <p className="text-sm !text-stone-800 leading-relaxed font-serif border-t border-stone-100 pt-3">
                        {author.bio}
                      </p>
                    )}

                    {author.isMember && author.memberId && (
                      <div className="pt-2 border-t border-stone-100 flex justify-end">
                        <Link
                          href={`/members/${author.memberId}`}
                          prefetch={false}
                          className="text-xs font-mono text-red-800 hover:underline inline-flex items-center gap-1 font-bold"
                        >
                          <span>عرض الملف الشخصي للعضو</span>
                          <ArrowLeft className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>

            {/* External Contributors / Guest Authors */}
            {article.guestAuthors && article.guestAuthors.length > 0 && (
              <div className="pt-6 border-t-2 border-stone-200 space-y-4">
                <h3 className="font-['Playfair_Display',serif] text-xl font-black uppercase tracking-wider !text-black flex items-center gap-2">
                  <UserPlus className="w-5 h-5 !text-red-800" />
                  <span>EXTERNAL CONTRIBUTORS • الباحثون والمؤلفون الخارجيون</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {article.guestAuthors.map((guest: string, index: number) => (
                    <Card
                      key={index}
                      className="p-4 bg-stone-50 border border-stone-300 rounded-none shadow-sm flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-stone-200 border border-stone-300 flex items-center justify-center font-bold text-stone-700 font-mono text-sm shrink-0">
                        {guest.trim().charAt(0) || "G"}
                      </div>
                      <div>
                        <h4 className="font-['Playfair_Display',serif] text-base font-bold !text-black">
                          {guest}
                        </h4>
                        <p className="text-[10px] font-mono !text-red-800 uppercase font-bold">
                          GUEST AUTHOR / مساهم خارجي
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Partner Institutions */}
            {article.partners && article.partners.length > 0 && (
              <div className="pt-6 border-t-2 border-stone-200 space-y-4">
                <h3 className="font-['Playfair_Display',serif] text-xl font-black uppercase tracking-wider !text-black flex items-center gap-2">
                  <Building2 className="w-5 h-5 !text-red-800" />
                  <span>بالتعاون مع • IN COLLABORATION WITH</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {article.partners.map((pa: any) => {
                    const partner = pa.partner || pa;
                    return (
                      <Link
                        key={partner.id || pa.partnerId}
                        href={`/partners/${partner.slug}`}
                        prefetch={false}
                        className="p-4 bg-white border border-stone-300 hover:border-black transition-colors flex items-center gap-3 group"
                      >
                        <div className="w-12 h-12 bg-stone-50 border border-stone-200 p-1 flex items-center justify-center shrink-0">
                          <SafeImage src={partner.logoUrl} alt={partner.name} fallbackType="partner" className="w-full h-full object-contain" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-['Playfair_Display',serif] text-sm font-bold !text-black group-hover:!text-red-800 transition-colors truncate">
                            {partner.name}
                          </h4>
                          <p className="text-[10px] font-mono !text-stone-500 uppercase font-bold">
                            شريك مؤسسي متعاون
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

          </main>

          {/* Sidebar Column */}
          <aside className="lg:col-span-4 space-y-10">

            <div className="border-t-4 border-black pt-4">
              <div className="flex items-center justify-between mb-6 border-b-2 border-stone-200 pb-3">
                <h2 className="font-['Playfair_Display',serif] text-xl font-black uppercase tracking-wider !text-black flex items-center gap-2">
                  <Flame className="w-5 h-5 !text-red-800" />
                  <span>THE LATEST</span>
                </h2>
                <span className="text-[10px] font-mono !text-stone-600 uppercase font-bold">CHRONICLE</span>
              </div>

              <div className="space-y-6">
                {latestArticles.length > 0 ? (
                  latestArticles.map((item: any) => (
                    <article key={item.id} className="border-b border-stone-200 pb-6 space-y-2 group">
                      <div className="flex items-center gap-2 text-[10px] font-mono !text-stone-600 uppercase font-bold">
                        <span className="!text-red-800">{item.category?.name || item.categoryName || "ESSAY"}</span>
                        <span>•</span>
                        <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                      </div>

                      <h3 className="font-['Playfair_Display',serif] text-lg font-bold !text-black group-hover:!text-red-800 transition-colors leading-snug">
                        <Link href={getArticlePublicUrl(item.slug, item.type)} prefetch={false}>
                          {item.title}
                        </Link>
                      </h3>

                      {item.excerpt && (
                        <p className="font-serif text-sm !text-stone-700 line-clamp-3 leading-relaxed">
                          {item.excerpt}
                        </p>
                      )}
                    </article>
                  ))
                ) : (
                  <p className="text-sm font-serif !text-stone-600 italic">No further publications available.</p>
                )}
              </div>
            </div>

            <Card className="p-6 bg-stone-100 border border-stone-300 rounded-none text-center space-y-4 shadow-sm">
              <Newspaper className="w-10 h-10 !text-red-800 mx-auto" />
              <h4 className="font-['Playfair_Display',serif] text-base font-black uppercase !text-black">
                PROMETHEUS ACADEMIC PRESS
              </h4>
              <p className="text-xs !text-stone-700 font-serif leading-relaxed">
                All articles published under Creative Commons Attribution licenses for open scholarly dissemination. Ensuring high-quality research accessibility.
              </p>
            </Card>

          </aside>

        </div>
      </div>
    </article>
  );
}
