import { NextRequest } from "next/server";

export function isReminderOwner(request: NextRequest) {
  const secret = process.env.REMINDER_SYNC_SECRET;
  return Boolean(secret && request.headers.get("authorization") === `Bearer ${secret}`);
}
