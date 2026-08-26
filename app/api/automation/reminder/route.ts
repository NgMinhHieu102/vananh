import { NextRequest, NextResponse } from "next/server";
import { sendPush } from "@/lib/push";
const messages: Record<string, string[]> = {
  morning: ["Mình ơi, kiểm tra đủ đồ trước khi đi làm nha 🎒", "Trước khi ra khỏi nhà, mình nhớ điện thoại, ví và chìa khóa nhé ❤️"],
  rain: ["Hôm nay có khả năng mưa, mình nhớ mang áo mưa nha ☔", "Trời đang hẹn mưa đó mình, mang áo mưa theo cho yên tâm nhé 🌧️"],
  work: ["Đi làm cẩn thận và có một ngày nhẹ nhàng nha mình ❤️", "Mình đi đường an toàn nhé, chúc một ngày thật suôn sẻ."],
  home: ["Tan làm rồi, mình kiểm tra đồ trước khi về nha 🏠", "Về nhà thôi mình ơi, nhớ đừng để quên đồ ở công ty nhé ❤️"],
  bedtime: ["Mình ngủ thật ngon nha ❤️", "Một ngày dài xong rồi, mình nghỉ ngơi thật ngon nhé 🌙"]
};
export async function POST(request: NextRequest) {
  if (!process.env.N8N_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.N8N_SECRET}`) return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 401 });
  try { const body = await request.json(); const type = String(body.type || ""); if (!messages[type]) return NextResponse.json({ error: "Loại lời nhắc không hợp lệ" }, { status: 400 }); const options = messages[type]; const message = typeof body.message === "string" && body.message.trim() ? body.message.trim() : options[new Date().getDate() % options.length]; await sendPush({ title: "Mình ơi ❤️", body: message, url: type === "morning" ? "/reminders" : "/" }); return NextResponse.json({ ok: true, message, source: body.message ? "n8n" : "mẫu có sẵn" }); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Tự động hóa thất bại" }, { status: 503 }); }
}
