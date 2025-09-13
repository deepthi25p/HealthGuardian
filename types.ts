
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface HealthFormData {
  age: number | '';
  gender: 'male' | 'female' | 'other' | '';
  lifestyle: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | '';
  isSmoker: boolean;
  diet: 'healthy' | 'average' | 'unhealthy' | '';
  sleepHours: number | '';
  stressLevel: 'low' | 'medium' | 'high' | '';
  symptoms: string;
  medicalHistory: string;
  reportImage?: File;
}

export interface HealthReport {
  riskScore: number;
  analysis: string;
  recommendations: {
    title: string;
    description: string;
  }[];
}

export interface HealthReportRecord {
  id: number;
  created_at: string;
  report_data: HealthReport;
  risk_score: number;
  user_id: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
