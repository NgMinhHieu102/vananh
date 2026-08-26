import { NextRequest, NextResponse } from "next/server";
import { fetchWeather } from "@/lib/weather";
export async function GET(request: NextRequest) { try { const city = request.nextUrl.searchParams.get("city")?.trim() || "Ho Chi Minh City"; if (city.length > 100) return NextResponse.json({ error: "Tên thành phố không hợp lệ" }, { status: 400 }); return NextResponse.json(await fetchWeather(city)); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Không thể tải thời tiết" }, { status: 502 }); } }
