import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/article-editor";
import { prisma } from "@/lib/db/prisma";
import {
  updateArticleAction,
  getMembersForSelectAction,
  getPartnersForSelectAction,
} from "@/app/actions/article-actions";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface EditArticlePageProps {
  params: Promise<{
    id: string;
  }> | {
    id: string;
  };
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const resolvedParams = params instanceof Promise || typeof (params as any)?.then === "function" ? await params : params;
  const rawId = resolvedParams?.id || "";
  const id = rawId ? decodeURIComponent(rawId) : "";

  if (!id && !rawId) {
    notFound();
  }

  let article: any = null;
  let availableMembers: any[] = [];
  let availablePartners: any[] = [];

  try {
    const [fetchedArticle, members, partners] = await Promise.all([
      prisma.article.findFirst({
        where: {
          OR: [{ id: rawId }, { id }, { slug: rawId }, { slug: id }],
        },
        include: {
          author: true,
          authors: true,
          category: true,
          memberRoles: { include: { member: true } },
          partners: { include: { partner: true } },
        },
      }).catch((err) => {
        console.error("Prisma error in EditArticlePage findFirst:", err);
        return null;
      }),
      getMembersForSelectAction().catch(() => []),
      getPartnersForSelectAction().catch(() => []),
    ]);

    article = fetchedArticle;
    availableMembers = Array.isArray(members) ? members : [];
    availablePartners = Array.isArray(partners) ? partners : [];
  } catch (e) {
    console.error("Error loading article for edit:", e);
  }

  if (!article) {
    notFound();
  }

  // Safely parse sources
  let parsedSources: string[] = [];
  if (Array.isArray(article.sources)) {
    parsedSources = article.sources;
  } else if (typeof article.sources === "string") {
    try {
      const p = JSON.parse(article.sources);
      if (Array.isArray(p)) parsedSources = p;
    } catch {}
  }

  // Safely parse guest authors
  let parsedGuestAuthors: string[] = [];
  if (Array.isArray(article.guestAuthors)) {
    parsedGuestAuthors = article.guestAuthors;
  } else if (typeof article.guestAuthors === "string") {
    try {
      const p = JSON.parse(article.guestAuthors);
      if (Array.isArray(p)) parsedGuestAuthors = p;
    } catch {}
  }

  const articleForEditor = {
    id: article.id,
    slug: article.slug || "",
    title: article.title || "",
    excerpt: article.excerpt || "",
    content: article.content || "",
    categoryName: article.category?.name || "عام",
    coverImage: article.coverImage || undefined,
    status: article.status || "DRAFT",
    type: article.type || "BLOG",
    sources: parsedSources,
    guestAuthors: parsedGuestAuthors,
    authors: (article.authors || []).map((a: any) => ({
      id: a.id,
      name: a.name || "",
      title: a.role || "مؤلف مشارك",
    })),
    memberRoles: (article.memberRoles || [])
      .filter((mr: any) => mr && (mr.member || mr.memberId))
      .map((mr: any) => ({
        memberId: mr.memberId || mr.member?.id,
        roleName: mr.roleName || "مؤلف مشارك",
      })),
    partners: (article.partners || [])
      .filter((p: any) => p && (p.partner || p.partnerId))
      .map((p: any) => ({
        id: p.partner?.id || p.partnerId,
        name: p.partner?.name || "شريك",
        logoUrl: p.partner?.logoUrl || "",
        roleName: p.roleName || "شريك إعلامي",
      })),
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/articles" prefetch={false}>
          <Button variant="ghost" size="sm" className="gap-2 text-[#6B7280] hover:text-white">
            <ArrowLeft className="w-4 h-4 text-[#E84A0C]" />
            <span>العودة لوحة تحكم المقالات والمجلة</span>
          </Button>
        </Link>
      </div>

      <ArticleEditor
        article={articleForEditor}
        availableMembers={availableMembers}
        availablePartners={availablePartners}
        saveAction={updateArticleAction}
      />
    </div>
  );
}
