import { NextRequest, NextResponse } from "next/server";
import { isReminderOwner } from "@/lib/reminder-auth";
import { redis } from "@/lib/redis";
import type { CustomReminder, Settings } from "@/lib/types";

type SyncBody = { settings?: Settings; customReminders?: CustomReminder[] };

export async function POST(request: NextRequest) {
  if (!isReminderOwner(request)) return NextResponse.json({ error: "Mã kết nối không đúng" }, { status: 401 });
  try {
    const body = await request.json() as SyncBody;
    if (!body.settings || !body.customReminders) return NextResponse.json({ error: "Thiếu dữ liệu lời nhắc" }, { status: 400 });
    await redis("SET", "love-reminder:schedule", JSON.stringify(body));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Không thể lưu lịch" }, { status: 503 });
  }
}
