
export type LifeStage = 'cycle' | 'pregnancy' | 'postpartum' | 'menopause' | 'child';
export type Goal = 'deficit' | 'maintenance' | 'recovery' | 'growth' | 'illness_recovery';
export type View = 'dashboard' | 'calendar' | 'labs' | 'profile' | 'shopping';
export type Climate = 'cold' | 'moderate' | 'hot';
export type Language = 'ru' | 'en' | 'ky';

export interface PriceHistory {
  item: string;
  price: number;
  date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  height: number;
  weight: number;
  goal: Goal;
  lifeStage: LifeStage;
  country: string;
  city: string;
  activityLevel: string;
  sportFrequency: string;
  sleepHours: number;
  allergies: string[];
  dislikedFoods: string[];
  favoriteFoods: string[];
  cycleLength: number;
  periodLength: number;
  lastPeriodDate: string;
  priceHistory?: PriceHistory[];
  onboardingComplete?: boolean;
  language?: Language;
}

export interface FoodAnalysis {
  dishName: string;
  detectedItems: string[];
  portionEstimate: string;
  calories: number;
  macros: {
    protein: number;
    fat: number;
    carbs: number;
  };
  micros: string[];
  comment: string;
  supportMessage: string;
}

export interface UserData extends Partial<UserProfile> {
  stageDetail?: string;
  region?: string;
  climate?: Climate;
  season?: string;
  symptoms?: string[];
  labs?: string;
}

export interface CycleData {
  periodDays: string[]; 
  cycleLength: number;
  periodLength: number;
}

export interface WeatherData {
  temp: number;
  description: string;
  city: string;
}

export interface Meal {
  label: string; 
  name: string;
  ingredients: string[];
}

export interface RecipeDetails {
  steps: string[];
  prepTime: string;
  difficulty: string;
  nutrients: string;
}

export interface DayRecommendation {
  dayNumber: number;
  meals: Meal[];
}

export interface Recommendation {
  calories: number;
  macros: {
    protein: number;
    fat: number;
    carbs: number;
  };
  micros: string[];
  days: DayRecommendation[];
  explanation: string;
  supportMessage: string;
  phaseName: string;
  phaseDescription: string;
  shoppingList: string[];
}
