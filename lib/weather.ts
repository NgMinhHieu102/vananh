import type { WeatherData } from "./types";

type WeatherApiResponse = {
  location?: { name?: string };
  current?: { temp_c?: number; condition?: { text?: string; code?: number } };
  forecast?: { forecastday?: Array<{ day?: { daily_chance_of_rain?: number } }> };
  error?: { message?: string };
};

function iconFor(condition: string, rain: number) {
  const value = condition.toLowerCase();
  if (rain >= 50 || value.includes("rain")) return "🌧️";
  if (value.includes("cloud") || value.includes("overcast")) return "☁️";
  if (value.includes("snow")) return "❄️";
  if (value.includes("sun") || value.includes("clear")) return "☀️";
  return "🌤️";
}

export async function fetchWeather(city: string): Promise<WeatherData> {
  const key = process.env.WEATHER_API_KEY;
  if (!key) throw new Error("Khóa API thời tiết chưa được cấu hình");
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(key)}&q=${encodeURIComponent(city)}&days=1&aqi=no&alerts=no`;
  const response = await fetch(url, { next: { revalidate: 900 } });
  const data = (await response.json()) as WeatherApiResponse;
  if (!response.ok) throw new Error(data.error?.message || "Không thể tải thời tiết");
  const condition = data.current?.condition?.text || "Unknown";
  const rainProbability = Number(data.forecast?.forecastday?.[0]?.day?.daily_chance_of_rain ?? 0);
  return {
    city: data.location?.name || city,
    temperature: Math.round(Number(data.current?.temp_c ?? 0)),
    condition,
    rainProbability,
    icon: iconFor(condition, rainProbability)
  };
}
