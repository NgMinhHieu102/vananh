import { NextRequest, NextResponse } from "next/server";
import { sendPushToSubscription } from "@/lib/push";
import { redis } from "@/lib/redis";
import type { CustomReminder, ReminderType, Settings } from "@/lib/types";

type StoredSchedule = { settings: Settings; customReminders: CustomReminder[] };
const types: ReminderType[] = ["morning", "rain", "work", "home", "bedtime"];

function currentVietnamTime() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return { date: `${value.year}-${value.month}-${value.day}`, time: `${value.hour}:${value.minute}` };
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 401 });
  try {
    const [rawSchedule, rawSubscription] = await Promise.all([
      redis<string | null>("GET", "love-reminder:schedule"),
      redis<string | null>("GET", "love-reminder:subscription")
    ]);
    if (!rawSchedule || !rawSubscription) return NextResponse.json({ ok: true, sent: 0, reason: "Chưa có lịch hoặc thiết bị" });
    const schedule = JSON.parse(rawSchedule) as StoredSchedule;
    const subscription = JSON.parse(rawSubscription);
    const now = currentVietnamTime();
    const due = [
      ...types.filter(type => schedule.settings[type].enabled && schedule.settings[type].time === now.time).map(type => ({ id: type, time: schedule.settings[type].time, message: schedule.settings[type].message })),
      ...schedule.customReminders.filter(item => item.active && item.time === now.time).map(item => ({ id: item.id, time: item.time, message: item.message }))
    ];
    let sent = 0;
    for (const item of due) {
      const lockKey = `love-reminder:sent:${now.date}:${item.id}:${item.time}`;
      const lock = await redis<string | null>("SET", lockKey, "1", "NX", "EX", 172800);
      if (lock !== "OK") continue;
      try {
        await sendPushToSubscription(subscription, { title: "Mình ơi ❤️", body: item.message, url: "/reminders", tag: `reminder-${now.date}-${item.id}-${item.time}` });
      } catch (error) {
        await redis("DEL", lockKey);
        throw error;
      }
      sent++;
    }
    return NextResponse.json({ ok: true, matched: due.length, sent, time: now.time });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Không thể chạy lịch" }, { status: 503 });
  }
}
