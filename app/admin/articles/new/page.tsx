import React from "react";
import Link from "next/link";
import { ArticleEditor } from "@/components/admin/article-editor";
import { createArticleDraftAction, getMembersForSelectAction, getPartnersForSelectAction } from "@/app/actions/article-actions";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const [availableMembers, availablePartners] = await Promise.all([
    getMembersForSelectAction(),
    getPartnersForSelectAction(),
  ]);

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
        availableMembers={availableMembers}
        availablePartners={availablePartners}
        saveAction={createArticleDraftAction}
      />
    </div>
  );
}
