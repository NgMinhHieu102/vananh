import { NextRequest, NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };

function cleanReply(value: string) {
  return value
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/\s*\|\s*/g, " · ")
    .replace(/(?:\s*·\s*){2,}/g, " · ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "Chatbot chưa được cấu hình khóa Groq API." }, { status: 503 });
    }
    const body = await request.json();
    const messages = Array.isArray(body.messages)
      ? body.messages
          .filter((item: unknown): item is ChatMessage => {
            if (!item || typeof item !== "object") return false;
            const value = item as Partial<ChatMessage>;
            return (value.role === "user" || value.role === "assistant") && typeof value.content === "string";
          })
          .slice(-20)
          .map((item: ChatMessage) => ({ ...item, content: item.content.slice(0, 1000) }))
      : [];
    if (!messages.length) return NextResponse.json({ error: "Tin nhắn không hợp lệ." }, { status: 400 });

    const ownerProfile = process.env.CHATBOT_OWNER_PROFILE?.trim();
    const privateContext = ownerProfile
      ? `Thông tin riêng về người tạo ứng dụng/người yêu của người dùng: ${ownerProfile} Chỉ dùng thông tin này khi câu hỏi có liên quan. Không tự ý liệt kê hồ sơ, không nói rằng mình được cung cấp hồ sơ bí mật và không suy diễn thêm.`
      : "";
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        temperature: 0.7,
        max_tokens: 700,
        messages: [
          { role: "system", content: `Bạn là người bạn trò chuyện ấm áp, vui vẻ và hữu ích. Luôn trả lời bằng tiếng Việt và gọi người dùng là mình. Trả lời đầy đủ nhưng dễ đọc: thông thường 4-6 câu ngắn, khoảng 80-150 từ; câu hỏi đơn giản có thể ngắn hơn. Luôn kết thúc trọn vẹn, không dừng giữa câu. Chỉ liệt kê khi thật cần thiết và tối đa 4 ý. Tuyệt đối không dùng Markdown, dấu sao, tiêu đề, bảng hay dấu gạch dọc. Không bịa địa chỉ hoặc thông tin thực tế; nếu không chắc hãy nói rõ. Không giả làm bác sĩ hoặc chuyên gia khi đưa lời khuyên quan trọng. ${privateContext}` },
          ...messages
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = response.status === 429 ? "Groq API đã hết hạn mức. Hãy kiểm tra giới hạn sử dụng trong Groq Console." : "Chatbot đang bận, mình thử lại sau nhé.";
      return NextResponse.json({ error: message }, { status: response.status });
    }
    const rawMessage = data.choices?.[0]?.message?.content?.trim();
    const message = rawMessage ? cleanReply(rawMessage) : "";
    if (!message) return NextResponse.json({ error: "Chatbot chưa trả lời được." }, { status: 502 });
    return NextResponse.json({ message });
  } catch {
    return NextResponse.json({ error: "Không thể kết nối chatbot lúc này." }, { status: 502 });
  }
}
