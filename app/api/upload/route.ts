import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "لم يتم تقديم أي ملف صالح للرفع" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `حجم الملف كبير جداً (${(file.size / (1024 * 1024)).toFixed(1)} ميجابايت). الحد الأقصى المسموح به هو 50 ميجابايت.` },
        { status: 413 }
      );
    }

    let buffer: Buffer;
    try {
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
    } catch (err: any) {
      return NextResponse.json(
        { error: "فشل في قراءة بيانات الملف المرفوع" },
        { status: 400 }
      );
    }

    // Create unique filename with clean safe fallback
    const originalName = file.name || "upload.png";
    const ext = (path.extname(originalName) || ".png").toLowerCase();
    const rawStem = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, "");
    const safeStem = rawStem.length > 0 ? rawStem.slice(0, 30) : "img";
    const filename = `${Date.now()}-${safeStem}${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // Ensure directory exists synchronously
    try {
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
    } catch (mkdirErr: any) {
      console.error("[UPLOAD API MKDIR ERROR]:", mkdirErr);
      return NextResponse.json(
        { error: `فشل إنشاء مجلد الرفع: ${mkdirErr.message}` },
        { status: 500 }
      );
    }

    const filePath = path.join(uploadDir, filename);

    // Write file to disk
    try {
      fs.writeFileSync(filePath, buffer);
    } catch (writeErr: any) {
      console.error("[UPLOAD API WRITE FILE ERROR]:", writeErr);
      return NextResponse.json(
        { error: `فشل كتابة الملف على الخادم: ${writeErr.message}` },
        { status: 500 }
      );
    }

    const url = `/uploads/${filename}`;
    return NextResponse.json({ url, success: true }, { status: 200 });
  } catch (error: any) {
    console.error("[UPLOAD API GENERAL ERROR]:", error);
    return NextResponse.json(
      { error: error?.message || "حدث خطأ غير متوقع أثناء رفع الملف" },
      { status: 500 }
    );
  }
}
