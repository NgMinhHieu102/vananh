import { NextRequest, NextResponse } from "next/server";
import { isReminderOwner } from "@/lib/reminder-auth";
import { redis } from "@/lib/redis";

export async function POST(request: NextRequest) {
  if (!isReminderOwner(request)) return NextResponse.json({ error: "Mã kết nối không đúng" }, { status: 401 });
  try {
    const subscription = await request.json();
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return NextResponse.json({ error: "Mã đăng ký thông báo không hợp lệ" }, { status: 400 });
    }
    await redis("SET", "love-reminder:subscription", JSON.stringify(subscription));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Không thể lưu thiết bị" }, { status: 503 });
  }
}
