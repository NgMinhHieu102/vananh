import { NextRequest, NextResponse } from "next/server";
import { sendPush } from "@/lib/push";
function authorized(req: NextRequest) { return !!process.env.N8N_SECRET && req.headers.get("authorization") === `Bearer ${process.env.N8N_SECRET}`; }
export async function POST(request: NextRequest) { if (!authorized(request)) return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 401 }); try { const body = await request.json(); if (!body.body) return NextResponse.json({ error: "Thiếu nội dung" }, { status: 400 }); await sendPush({ title: body.title || "Mình ơi ❤️", body: body.body, url: body.url || "/" }); return NextResponse.json({ ok: true }); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Không thể gửi" }, { status: 503 }); } }
