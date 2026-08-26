import type { Settings } from "./types";

export const defaultSettings: Settings = {
  morning: { enabled: true, time: "07:30", message: "Mình ơi, kiểm tra đồ trước khi đi làm nha ❤️" },
  rain: { enabled: true, time: "07:45", threshold: 50, message: "Hôm nay có khả năng mưa, nhớ mang áo mưa nha ☔" },
  work: { enabled: true, time: "08:00", message: "Đi làm cẩn thận nha mình ❤️" },
  home: { enabled: true, time: "17:30", message: "Tan làm rồi, nhớ kiểm tra đồ trước khi về nha ❤️ Đi đường cẩn thận." },
  bedtime: { enabled: true, time: "22:30", message: "Ngủ ngon nha mình ❤️" },
  location: "Ho Chi Minh City"
};

export const defaultChecklist = [
  { id: "phone", label: "Điện thoại", emoji: "📱" },
  { id: "wallet", label: "Ví", emoji: "👛" },
  { id: "keys", label: "Chìa khóa", emoji: "🔑" },
  { id: "raincoat", label: "Áo mưa", emoji: "☔" },
  { id: "headphones", label: "Tai nghe", emoji: "🎧" },
  { id: "water", label: "Bình nước", emoji: "💧" }
];
