export interface SectionConfig {
  name: string;
  key: string;
  total_questions: number;
  max_marks: number;
  marks_per_correct: number;
  negative_per_wrong: number;
  duration_minutes: number | null;
  order: number;
}

export interface ExamConfig {
  id: string; // "ssc-cgl-tier-1"
  exam_name: string;
  exam_category: string;
  tier: string;
  is_qualifying: boolean;
  total_duration_minutes: number;
  has_sectional_timing: boolean;
  sections: SectionConfig[];
}

export interface MockSection {
  section_key: string;
  section_name: string;
  questions_attempted: number;
  questions_correct: number;
  questions_wrong: number;
  questions_skipped?: number;
  net_score?: number;
  time_spent_minutes?: number;
  silly_mistakes: number;
  concept_gaps: number;
  time_pressure_errors: number;
  mistake_notes?: string;
  mastered_mistakes?: boolean;
}

export interface MockRecord {
  id?: string;
  exam_config_id: string;
  mock_name: string;
  platform: string;
  attempted_at: string; // ISO date string
  percentile?: number;
  overall_rank?: number;
  result_url?: string;
  notes?: string;
  sections: MockSection[];
  
  // Computed totals for easy querying
  total_attempted?: number;
  total_correct?: number;
  total_wrong?: number;
  total_net_score?: number;
  overall_accuracy?: number;
  created_at?: string;
}

export interface UserTarget {
  id?: string;
  exam_config_id: string;
  target_score: number;
  target_percentile?: number;
  sectional_targets?: Record<string, number>;
  exam_date?: string;
  updated_at: string;
}

export interface StudyLog {
  id?: string;
  date: string;
  hours: number;
}
