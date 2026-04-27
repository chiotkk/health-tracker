import Dexie, { type Table } from 'dexie';

export interface UserSettings {
  id: number;
  timezone: string;
  calorieTarget: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
  fibreTargetOptional?: number;
  preferredUnits: string;
  currentExperimentId?: string;
}

export interface MealLog {
  id?: string; // string uuid
  timestamp: number;
  localDate: string; // YYYY-MM-DD
  source: 'camera' | 'gallery' | 'text' | 'voice' | 'quick_repeat' | 'manual';
  description: string;
  imageUriOptional?: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFibreOptional?: number;
  fodmapTags: string[];
  aiConfidence: 'low' | 'medium' | 'high';
  userConfirmed: boolean;
  notes: string;
}

export interface MealItem {
  id?: string;
  mealLogId: string;
  name: string;
  quantity: string;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibreOptional?: number;
  fodmapTags: string[];
  confidence: 'low' | 'medium' | 'high';
}

export interface SymptomLog {
  id?: string;
  timestamp: number;
  localDate: string;
  bloating0to10: number;
  gas0to10: number;
  pain0to10: number;
  reflux0to10: number;
  nausea0to10: number;
  energy0to10: number;
  mood0to10: number;
  stress0to10: number;
  notes: string;
}

export interface BowelLog {
  id?: string;
  timestamp: number;
  localDate: string;
  bristolType1to7: number;
  urgency0to10: number;
  completeness0to10: number;
  straining: boolean;
  notes: string;
}

export interface Experiment {
  id?: string;
  phase: 'baseline' | 'restriction' | 'reintroduction' | 'personalization';
  startDate: string; // YYYY-MM-DD
  endDateOptional?: string;
  targetFodmapGroupOptional?: string;
  challengeFoodOptional?: string;
  doseLevelOptional?: 'low' | 'medium' | 'high';
  status: 'active' | 'completed' | 'paused';
  notes: string;
}

export interface Insight {
  id?: string;
  generatedAt: number;
  type: 'nutrition' | 'fodmap' | 'bowel' | 'symptom' | 'confounder' | 'safety' | 'summary';
  summary: string;
  evidence: string[];
  confidence: 'low' | 'medium' | 'high';
  suggestedActionOptional?: string;
}

export class AppDatabase extends Dexie {
  userSettings!: Table<UserSettings, number>;
  mealLogs!: Table<MealLog, string>;
  mealItems!: Table<MealItem, string>;
  symptomLogs!: Table<SymptomLog, string>;
  bowelLogs!: Table<BowelLog, string>;
  experiments!: Table<Experiment, string>;
  insights!: Table<Insight, string>;

  constructor() {
    super('GutNutritionDB');
    this.version(1).stores({
      userSettings: 'id',
      mealLogs: 'id, timestamp, localDate, source',
      mealItems: 'id, mealLogId',
      symptomLogs: 'id, timestamp, localDate',
      bowelLogs: 'id, timestamp, localDate',
      experiments: 'id, status',
      insights: 'id, generatedAt, type'
    });
  }
}

export const db = new AppDatabase();
