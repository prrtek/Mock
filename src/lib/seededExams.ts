import type { ExamConfig } from "../types";

export const SEEDED_EXAMS: ExamConfig[] = [
  // --- SSC EXAMS ---
  {
    id: "ssc-cgl-tier-1",
    exam_name: "SSC CGL Tier 1",
    exam_category: "SSC",
    tier: "Tier 1",
    is_qualifying: true,
    total_duration_minutes: 60,
    has_sectional_timing: true,
    sections: [
      { name: "General Intelligence & Reasoning", key: "reasoning", total_questions: 25, max_marks: 50, marks_per_correct: 2, negative_per_wrong: 0.5, duration_minutes: 15, order: 1 },
      { name: "General Awareness", key: "ga", total_questions: 25, max_marks: 50, marks_per_correct: 2, negative_per_wrong: 0.5, duration_minutes: 15, order: 2 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 25, max_marks: 50, marks_per_correct: 2, negative_per_wrong: 0.5, duration_minutes: 15, order: 3 },
      { name: "English Comprehension", key: "english", total_questions: 25, max_marks: 50, marks_per_correct: 2, negative_per_wrong: 0.5, duration_minutes: 15, order: 4 }
    ]
  },
  {
    id: "ssc-cgl-tier-2",
    exam_name: "SSC CGL Tier 2",
    exam_category: "SSC",
    tier: "Tier 2",
    is_qualifying: false,
    total_duration_minutes: 135,
    has_sectional_timing: true,
    sections: [
      { name: "Mathematical Abilities", key: "maths", total_questions: 30, max_marks: 90, marks_per_correct: 3, negative_per_wrong: 1, duration_minutes: 30, order: 1 },
      { name: "Reasoning and General Intelligence", key: "reasoning", total_questions: 30, max_marks: 90, marks_per_correct: 3, negative_per_wrong: 1, duration_minutes: 30, order: 2 },
      { name: "English Language", key: "english", total_questions: 45, max_marks: 135, marks_per_correct: 3, negative_per_wrong: 1, duration_minutes: 30, order: 3 },
      { name: "General Awareness", key: "ga", total_questions: 25, max_marks: 75, marks_per_correct: 3, negative_per_wrong: 1, duration_minutes: 30, order: 4 },
      { name: "Computer Knowledge", key: "computer", total_questions: 20, max_marks: 60, marks_per_correct: 3, negative_per_wrong: 1, duration_minutes: 15, order: 5 }
    ]
  },

  // --- SBI EXAMS ---
  {
    id: "sbi-po-prelims",
    exam_name: "SBI PO Prelims",
    exam_category: "Banking",
    tier: "Prelims",
    is_qualifying: false,
    total_duration_minutes: 60,
    has_sectional_timing: true,
    sections: [
      { name: "English Language", key: "english", total_questions: 30, max_marks: 30, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 1 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 2 },
      { name: "Reasoning Ability", key: "reasoning", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 3 }
    ]
  },
  {
    id: "sbi-po-mains",
    exam_name: "SBI PO Mains",
    exam_category: "Banking",
    tier: "Mains",
    is_qualifying: false,
    total_duration_minutes: 180,
    has_sectional_timing: true,
    sections: [
      { name: "Reasoning & Computer", key: "reasoning", total_questions: 45, max_marks: 60, marks_per_correct: 1.33, negative_per_wrong: 0.33, duration_minutes: 60, order: 1 },
      { name: "Data Analysis & Interpretation", key: "di", total_questions: 35, max_marks: 60, marks_per_correct: 1.71, negative_per_wrong: 0.43, duration_minutes: 45, order: 2 },
      { name: "General/Banking Awareness", key: "ga", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 35, order: 3 },
      { name: "English Language", key: "english", total_questions: 35, max_marks: 40, marks_per_correct: 1.14, negative_per_wrong: 0.28, duration_minutes: 40, order: 4 }
    ]
  },

  // --- IBPS PO EXAMS ---
  {
    id: "ibps-po-prelims",
    exam_name: "IBPS PO Prelims",
    exam_category: "Banking",
    tier: "Prelims",
    is_qualifying: false,
    total_duration_minutes: 60,
    has_sectional_timing: true,
    sections: [
      { name: "English Language", key: "english", total_questions: 30, max_marks: 30, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 1 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 2 },
      { name: "Reasoning Ability", key: "reasoning", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 3 }
    ]
  },
  {
    id: "ibps-po-mains",
    exam_name: "IBPS PO Mains",
    exam_category: "Banking",
    tier: "Mains",
    is_qualifying: false,
    total_duration_minutes: 180,
    has_sectional_timing: true,
    sections: [
      { name: "Reasoning & Computer", key: "reasoning", total_questions: 45, max_marks: 60, marks_per_correct: 1.33, negative_per_wrong: 0.33, duration_minutes: 60, order: 1 },
      { name: "General/Banking Awareness", key: "ga", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 35, order: 2 },
      { name: "English Language", key: "english", total_questions: 35, max_marks: 40, marks_per_correct: 1.14, negative_per_wrong: 0.28, duration_minutes: 40, order: 3 },
      { name: "Data Analysis & Interpretation", key: "di", total_questions: 35, max_marks: 60, marks_per_correct: 1.71, negative_per_wrong: 0.43, duration_minutes: 45, order: 4 }
    ]
  },

  // --- IBPS CLERK EXAMS ---
  {
    id: "ibps-clerk-prelims",
    exam_name: "IBPS Clerk Prelims",
    exam_category: "Banking",
    tier: "Prelims",
    is_qualifying: false,
    total_duration_minutes: 60,
    has_sectional_timing: true,
    sections: [
      { name: "English Language", key: "english", total_questions: 30, max_marks: 30, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 1 },
      { name: "Numerical Ability", key: "quant", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 2 },
      { name: "Reasoning Ability", key: "reasoning", total_questions: 35, max_marks: 35, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 20, order: 3 }
    ]
  },
  {
    id: "ibps-clerk-mains",
    exam_name: "IBPS Clerk Mains",
    exam_category: "Banking",
    tier: "Mains",
    is_qualifying: false,
    total_duration_minutes: 160,
    has_sectional_timing: true,
    sections: [
      { name: "General/Financial Awareness", key: "ga", total_questions: 50, max_marks: 50, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 35, order: 1 },
      { name: "General English", key: "english", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 35, order: 2 },
      { name: "Reasoning Ability & Computer", key: "reasoning", total_questions: 50, max_marks: 60, marks_per_correct: 1.2, negative_per_wrong: 0.3, duration_minutes: 45, order: 3 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 50, max_marks: 50, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: 45, order: 4 }
    ]
  },
  
  // --- RRB PO EXAMS ---
  {
    id: "rrb-po-prelims",
    exam_name: "RRB PO Prelims",
    exam_category: "Banking",
    tier: "Prelims",
    is_qualifying: false,
    total_duration_minutes: 45,
    has_sectional_timing: false,
    sections: [
      { name: "Reasoning", key: "reasoning", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 1 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 2 }
    ]
  },
  {
    id: "rrb-po-mains",
    exam_name: "RRB PO Mains",
    exam_category: "Banking",
    tier: "Mains",
    is_qualifying: false,
    total_duration_minutes: 120,
    has_sectional_timing: false,
    sections: [
      { name: "Reasoning", key: "reasoning", total_questions: 40, max_marks: 50, marks_per_correct: 1.25, negative_per_wrong: 0.3125, duration_minutes: null, order: 1 },
      { name: "Computer Knowledge", key: "computer", total_questions: 40, max_marks: 20, marks_per_correct: 0.5, negative_per_wrong: 0.125, duration_minutes: null, order: 2 },
      { name: "General Awareness", key: "ga", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 3 },
      { name: "English/Hindi Language", key: "english", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 4 },
      { name: "Quantitative Aptitude", key: "quant", total_questions: 40, max_marks: 50, marks_per_correct: 1.25, negative_per_wrong: 0.3125, duration_minutes: null, order: 5 }
    ]
  },

  // --- RRB CLERK EXAMS ---
  {
    id: "rrb-clerk-prelims",
    exam_name: "RRB Clerk Prelims",
    exam_category: "Banking",
    tier: "Prelims",
    is_qualifying: false,
    total_duration_minutes: 45,
    has_sectional_timing: false,
    sections: [
      { name: "Reasoning", key: "reasoning", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 1 },
      { name: "Numerical Ability", key: "quant", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 2 }
    ]
  },
  {
    id: "rrb-clerk-mains",
    exam_name: "RRB Clerk Mains",
    exam_category: "Banking",
    tier: "Mains",
    is_qualifying: false,
    total_duration_minutes: 120,
    has_sectional_timing: false,
    sections: [
      { name: "Reasoning", key: "reasoning", total_questions: 40, max_marks: 50, marks_per_correct: 1.25, negative_per_wrong: 0.3125, duration_minutes: null, order: 1 },
      { name: "Computer Knowledge", key: "computer", total_questions: 40, max_marks: 20, marks_per_correct: 0.5, negative_per_wrong: 0.125, duration_minutes: null, order: 2 },
      { name: "General Awareness", key: "ga", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 3 },
      { name: "English/Hindi Language", key: "english", total_questions: 40, max_marks: 40, marks_per_correct: 1, negative_per_wrong: 0.25, duration_minutes: null, order: 4 },
      { name: "Numerical Ability", key: "quant", total_questions: 40, max_marks: 50, marks_per_correct: 1.25, negative_per_wrong: 0.3125, duration_minutes: null, order: 5 }
    ]
  }
];
