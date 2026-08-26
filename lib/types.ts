export type ReminderType = "morning" | "rain" | "work" | "home" | "bedtime";

export interface ReminderSetting {
  enabled: boolean;
  time: string;
  message: string;
}

export interface Settings {
  morning: ReminderSetting;
  rain: ReminderSetting & { threshold: number };
  work: ReminderSetting;
  home: ReminderSetting;
  bedtime: ReminderSetting;
  location: string;
}

export interface CustomReminder {
  id: string;
  name: string;
  time: string;
  message: string;
  weather: "None" | "Rain" | "Hot" | "Cold";
  active: boolean;
}

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  rainProbability: number;
  icon: string;
}
