
export interface UserProfile {
  name: string;
  heightCm: number;
}

export interface WeeklyEntry {
  id: number;
  week: number;
  weightKg: number;
  bmi: number;
}
