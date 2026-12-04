import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
import { incrementArticleViewCount } from "@/app/actions/article-actions";
import { NewspaperArticleView } from "@/components/shared/newspaper-article-view";

import path from "path";
import fs from "fs";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  let decodedSlug = slug;
  try {
    decodedSlug = decodeURIComponent(slug);
  } catch {
    decodedSlug = slug;
  }

  try {
    const article = await prisma.article.findUnique({
      where: { slug: decodedSlug },
    });
    if (article) {
      return {
        title: `${article.title} | The Prometheus Post`,
        description: article.excerpt || "ورقة بحثية منشورة في مجلة بروميثيوس الأكاديمية.",
      };
    }
  } catch (e) {}

  return {
    title: "The Prometheus Post | الأبحاث الأكاديمية المحكمة",
  };
}

export default async function PrometheusPostSingleArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  let decodedSlug = slug;
  try {
    decodedSlug = decodeURIComponent(slug);
  } catch {
    decodedSlug = slug;
  }

  let article: any = null;
  let latestArticles: any[] = [];

  try {
    article = await prisma.article.findUnique({
      where: { slug: decodedSlug },
      include: {
        author: true,
        authors: true,
        category: true,
        memberRoles: { include: { member: true } },
        partners: { include: { partner: true } },
      },
    });

    if (article) {
      // Ensure both coverImage and image property accessors are available
      const resolvedCoverUrl = article.coverImage || article.image || null;
      article.coverImage = resolvedCoverUrl;
      article.image = resolvedCoverUrl;

      // Log the value of the image src before rendering
      console.log("Article cover URL:", article?.coverImage || article?.image);

      // Verify file existence on disk for local relative /uploads paths
      if (resolvedCoverUrl && typeof resolvedCoverUrl === "string" && resolvedCoverUrl.startsWith("/uploads/")) {
        const localPath = path.join(process.cwd(), "public", resolvedCoverUrl);
        if (fs.existsSync(localPath)) {
          console.log(`[PtPost] Verified cover image file exists on disk: ${localPath}`);
        } else {
          console.warn(`[PtPost] Warning: cover image file does not exist on disk: ${localPath}`);
        }
      }

      incrementArticleViewCount(article.id).catch(() => {});
    }

    latestArticles = await prisma.article.findMany({
      where: {
        slug: { not: decodedSlug },
        type: "ACADEMIC",
        status: "PUBLISHED",
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    latestArticles = latestArticles.map((a: any) => ({
      ...a,
      coverImage: a.coverImage || a.image || null,
      image: a.coverImage || a.image || null,
    }));
  } catch (e) {
    console.error("[PtPost] Error loading academic article:", e);
  }

  if (!article) {
    notFound();
  }

  return (
    <NewspaperArticleView
      article={article}
      latestArticles={latestArticles}
      backLinkHref="/PtPost/articles"
      backLinkLabel="العودة إلى أرشيف أوراق Prometheus Post"
    />
  );
}
