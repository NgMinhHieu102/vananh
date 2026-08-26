"use client";

import { useEffect, useState } from "react";

function vietnamHour() {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", hour12: false }).format(new Date()));
}

function greetingFor(hour: number) {
  if (hour >= 5 && hour < 11) return "Chào buổi sáng";
  if (hour >= 11 && hour < 13) return "Chào buổi trưa";
  if (hour >= 13 && hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export function TimeGreeting() {
  const [greeting, setGreeting] = useState("Chào mình iu");
  useEffect(() => {
    const update = () => setGreeting(greetingFor(vietnamHour()));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <>{greeting}, mình iu <span aria-hidden>❤️</span></>;
}
