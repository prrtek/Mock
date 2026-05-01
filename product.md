# Universal Mock Test Tracker — Product Requirements Document

**Version:** 1.0  
**Date:** May 2026  
**Status:** Draft  
**Owner:** Product Team

---

## 1. Executive Summary

The Universal Mock Test Tracker is a web application designed for Indian competitive exam aspirants preparing for SSC CGL, SBI PO, IBPS PO, IBPS Clerk, RRB PO, and RRB Clerk. The product solves a critical gap: candidates currently track their mock test performance in Excel sheets or physical notebooks, losing the ability to detect trends, identify weak areas across attempts, and compare performance across different exam types.

The app provides exam-specific analytics dashboards, a unified cross-exam overview, and deep sectional analytics — all configurable to each exam's unique marking scheme and structure.

---

## 2. Problem Statement

### The Core Pain

Aspirants take 50–150 mock tests across 6–12 months of preparation. Without structured tracking:
- They cannot tell if their percentile is improving or stagnating.
- They repeat the same types of errors ("silly mistakes") without recognising the pattern.
- They mix up performance across exams with different difficulty levels, creating false confidence or false panic.
- They don't know which section to prioritise in their last 30 days.

### Who This Is For

**Primary Persona — "The Serious Aspirant":** College student or working professional, 22–28 years old, preparing for 2–3 exams simultaneously. Takes 3–5 mocks per week. Currently uses an Excel sheet or Testbook/Adda247 portal but finds analytics too shallow or locked behind paywalls.

**Secondary Persona — "The Mentor/Educator":** A coaching institute teacher who wants to track a batch of students' progress across multiple mocks. (v2 scope.)

---

## 3. Product Goals

1. Reduce time to insight from "I just gave a mock" to "I know exactly what to fix" to under 2 minutes.
2. Provide exam-accurate score calculation (accounting for each exam's marking scheme).
3. Surface the single most-impactful action a student can take before their next mock.
4. Be fast enough to use on mobile (the primary device of our target user).

---

## 4. Scope

### In Scope (v1)

- Exam types: SSC CGL Tier 1, SSC CGL Tier 2, SBI PO Prelims, SBI PO Mains, IBPS PO Prelims, IBPS PO Mains, IBPS Clerk Prelims, IBPS Clerk Mains, RRB PO Prelims, RRB PO Mains
- Mock entry: Manual entry of section-wise scores and attempts
- Unified dashboard: Latest 5 mocks across all exam types
- Exam-specific dashboards with isolated graphs
- Deep analytics: Scatter, heatmap, percentile tracker, error categorization
- Mock comparison (side-by-side, 2 mocks)
- User authentication and data persistence
- PWA support for mobile home screen install

### Out of Scope (v1)

- Automatic score import from test portals
- Batch/group tracking for educators
- AI-powered study plan generation
- Integration with YouTube or study material resources

---

## 5. Exam Configuration Reference

### 5.1 SSC CGL

**Tier 1 (Qualifying — pass/fail)**

| Section | Questions | Marks/Q | Negative | Total |
|---|---|---|---|---|
| General Intelligence & Reasoning | 25 | +2 | -0.5 | 50 |
| General Awareness | 25 | +2 | -0.5 | 50 |
| Quantitative Aptitude | 25 | +2 | -0.5 | 50 |
| English Comprehension | 25 | +2 | -0.5 | 50 |
| **Total** | **100** | | | **200** |

Duration: 60 minutes, no sectional limit. Tier 1 is qualifying — only overall score matters for cutoff. The app should flag Tier 1 as "qualifying" and not apply weightage logic.

**Tier 2 (Weightage-based — score carries forward)**

| Paper | Sessions | Total Marks | Weight in Merit |
|---|---|---|---|
| Paper I: Math & Reasoning | 2 sessions | 390 | High |
| Paper II: English & GK | 2 sessions | 360 + 150 | Medium |

Marking in Tier 2: +3 per correct, -1 per wrong for Maths; +2/-0.66 for Reasoning; +1/-0.25 for English.  
The app must store per-paper marking schemes and allow them to be configured.

### 5.2 Banking Exams (SBI/IBPS PO & Clerk)

**Standard Marking:** +1 per correct, -0.25 per wrong (applies to all banking prelims and mains).

**SBI PO Prelims**

| Section | Questions | Marks | Time |
|---|---|---|---|
| English Language | 30 | 30 | 20 min |
| Quantitative Aptitude | 35 | 35 | 20 min |
| Reasoning Ability | 35 | 35 | 20 min |
| **Total** | **100** | **100** | **60 min** |

Sectional timing is enforced — the app must record time spent per section separately.

**SBI PO Mains**

| Section | Questions | Marks | Time |
|---|---|---|---|
| Reasoning & Computer Aptitude | 45 | 60 | 60 min |
| Data Analysis & Interpretation | 35 | 60 | 45 min |
| General/Economy/Banking Awareness | 40 | 40 | 35 min |
| English Language | 35 | 40 | 40 min |

**IBPS PO Prelims:** Same structure as SBI PO Prelims.  
**IBPS PO Mains:** Similar to SBI PO Mains with minor question count differences.  
**Clerk Prelims/Mains:** Fewer questions in Reasoning/Quant, no Computer section.  
**RRB PO/Clerk:** Regional language options; similar sectional structure.

---

## 6. User Stories

### Epic 1 — Mock Entry

**US-101:** As an aspirant, I want to log a new mock test by selecting the exam type (e.g., "SBI PO Prelims") so that the app knows which marking scheme to apply automatically.

**US-102:** As an aspirant, I want to enter section-wise questions attempted, correct, and incorrect for each section so that the app can calculate my net score without manual math.

**US-103:** As an aspirant, I want to enter the time I spent on each section (for banking exams with sectional timing) so that I can track time efficiency per section.

**US-104:** As an aspirant, I want to enter the estimated percentile from the test platform (if available) so the app can track my percentile over time.

**US-105:** As an aspirant, I want to tag each question attempt as "Silly Mistake," "Concept Gap," or "Time Pressure" at the topic level so that I can track which type of error dominates my performance.

**US-106:** As an aspirant, I want to add a free-text note to each mock (e.g., "Attempted this after 3 hours of sleep, performance affected") so I can add context to outlier results.

### Epic 2 — Unified Dashboard

**US-201:** As an aspirant, I want to see my latest 5 mock tests across all exam types on the home dashboard so that I get a quick bird's-eye view of recent performance.

**US-202:** As an aspirant, I want to see each recent mock displayed as a card showing: exam type, date, net score, total marks, percentile, and accuracy — so I can scan my recent history in seconds.

**US-203:** As an aspirant, I want the dashboard to show me a "Top Insight" callout (e.g., "Your English accuracy has dropped 8% over your last 3 SBI mocks") so I don't have to dig into analytics to find the most important signal.

### Epic 3 — Exam-Specific Tracking

**US-301:** As an aspirant, I want to switch to an exam-specific tab (e.g., "IBPS PO") and see only that exam's mocks so that difficulty-level differences don't distort my trend charts.

**US-302:** As an aspirant, I want to see a score trend line chart for the selected exam showing net score over time so I can visualise if I'm improving.

**US-303:** As an aspirant, I want to see a section accuracy bar chart for the selected exam so I can immediately see which section is my weakest.

### Epic 4 — Deep Analytics

**US-401 — Accuracy vs Attempts Scatter:** As an aspirant, I want to see a scatter plot of "Accuracy %" on Y-axis vs "Questions Attempted" on X-axis (one point per mock) for the selected exam so I can find my optimal attempt zone — the cluster where high accuracy meets high attempts.

**US-402 — Sectional Heatmap:** As an aspirant, I want to see a heatmap grid where rows are sections and columns are the last N mocks so I can instantly identify which section-mock combination has the worst accuracy.

**US-403 — Percentile Tracker:** As an aspirant, I want a line chart showing my percentile across successive mocks (for the selected exam) so I can see if I'm trending towards my target percentile.

**US-404 — Error Categorization:** As an aspirant, I want to see a stacked bar chart breaking down my errors per section into "Silly Mistakes," "Concept Gaps," and "Time Pressure" so I can decide whether to focus on speed, revision, or new concept learning.

**US-405 — Mock Comparison:** As an aspirant, I want to select any two mocks from the same exam type and see them compared side-by-side (section scores, accuracy, time, error types) so I can understand what changed between a good mock and a bad one.

### Epic 5 — Settings & Configuration

**US-501:** As an aspirant, I want to set my target percentile for each exam so the percentile tracker can show a reference line and gap-to-target.

**US-502:** As an aspirant, I want to configure the marking scheme for a custom exam type (in case a platform uses a non-standard scheme) so the score calculation remains accurate.

**US-503:** As an aspirant, I want to export my data as a CSV so I can back it up or do my own analysis in Excel.

---

## 7. UI/UX Wireframe — Analytics Page

### Layout Architecture

The Analytics page uses a two-panel layout: a left sidebar for filter controls and a main content area with chart tiles. On mobile (<768px), the sidebar collapses into a top filter bar.

### Top Controls Bar

- **Exam Selector:** Dropdown — "SSC CGL Tier 1 | SSC CGL Tier 2 | SBI PO Prelims | SBI PO Mains | IBPS PO | IBPS Clerk | RRB PO | All Exams"
- **Date Range Picker:** "Last 10 mocks | Last 30 days | All Time | Custom"
- **Compare Toggle:** Button to enter "Compare Mode" which lets user select 2 mocks from the list below

### Chart Grid (2-column on desktop, 1-column on mobile)

**Row 1 — Full Width:**
```
┌─────────────────────────────────────────────────────────────────┐
│  PERCENTILE TRACKER                                              │
│  Line chart: X = Mock # (or date), Y = Percentile 0–100         │
│  Dashed red reference line at target percentile                  │
│  Tooltip on hover shows: date, score, rank estimate              │
└─────────────────────────────────────────────────────────────────┘
```

**Row 2 — Two columns:**
```
┌────────────────────────────┐  ┌────────────────────────────────┐
│  SCORE TREND               │  │  SECTION ACCURACY              │
│  Area chart, net score     │  │  Horizontal bar chart          │
│  per mock vs cutoff line   │  │  English | Quant | Reasoning   │
│                            │  │  General Awareness | DI         │
└────────────────────────────┘  └────────────────────────────────┘
```

**Row 3 — Two columns:**
```
┌────────────────────────────┐  ┌────────────────────────────────┐
│  ACCURACY vs ATTEMPTS      │  │  ERROR CATEGORIZATION          │
│  Scatter plot              │  │  Stacked bar per section        │
│  Y = Accuracy %            │  │  ■ Silly Mistake               │
│  X = Questions Attempted   │  │  ■ Concept Gap                 │
│  Color = recent vs older   │  │  ■ Time Pressure               │
└────────────────────────────┘  └────────────────────────────────┘
```

**Row 4 — Full Width:**
```
┌─────────────────────────────────────────────────────────────────┐
│  SECTIONAL HEATMAP                                               │
│  Rows = Sections (English, Quant, Reasoning, GA, DI)            │
│  Columns = Mocks (Mock 1 … Mock N)                              │
│  Cell = Accuracy %, color from red (0%) to green (100%)         │
│  Hover tooltip: exact accuracy, date, questions attempted        │
└─────────────────────────────────────────────────────────────────┘
```

### Compare Mode UI

When Compare Mode is activated, the main area splits vertically. User selects Mock A from left dropdown and Mock B from right dropdown. Below each mock name is a breakdown table showing section-wise data. Differences are highlighted: green if B is better than A, red if worse.

---

## 8. Database Schema

### SQL Schema

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  preferences JSONB DEFAULT '{}'
);

-- Exam configurations (seeded + user-customizable)
CREATE TABLE exam_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),   -- NULL = global/seeded config
  exam_name TEXT NOT NULL,              -- e.g. "SBI PO Prelims"
  exam_category TEXT NOT NULL,          -- "SSC" | "Banking" | "RRB" | "Custom"
  tier TEXT,                            -- "Prelims" | "Mains" | "Tier1" | "Tier2"
  is_qualifying BOOLEAN DEFAULT FALSE,  -- TRUE for SSC Tier 1
  total_duration_minutes INTEGER,
  has_sectional_timing BOOLEAN DEFAULT FALSE,
  sections JSONB NOT NULL,              -- array of section configs (see below)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Section config (embedded in exam_configs.sections JSONB):
-- {
--   "name": "Quantitative Aptitude",
--   "key": "quant",
--   "total_questions": 35,
--   "max_marks": 35,
--   "marks_per_correct": 1,
--   "negative_per_wrong": 0.25,
--   "duration_minutes": 20,   -- null if no sectional timing
--   "order": 2
-- }

-- Mock test records
CREATE TABLE mocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  exam_config_id UUID REFERENCES exam_configs(id) NOT NULL,
  mock_name TEXT,                       -- e.g. "SBI PO Prelims Mock 12"
  platform TEXT,                        -- "Testbook" | "Adda247" | "Custom" etc.
  attempted_at DATE NOT NULL,
  percentile NUMERIC(5,2),              -- entered manually from platform
  overall_rank INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Section-level performance per mock
CREATE TABLE mock_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mock_id UUID REFERENCES mocks(id) ON DELETE CASCADE NOT NULL,
  section_key TEXT NOT NULL,            -- matches exam_config section key
  section_name TEXT NOT NULL,
  questions_attempted INTEGER NOT NULL DEFAULT 0,
  questions_correct INTEGER NOT NULL DEFAULT 0,
  questions_wrong INTEGER NOT NULL DEFAULT 0,
  questions_skipped INTEGER GENERATED ALWAYS AS 
    (COALESCE((SELECT total_questions FROM ... ), 0) - questions_attempted - questions_wrong) STORED,
  net_score NUMERIC(8,2) GENERATED ALWAYS AS 
    (questions_correct * marks_per_correct - questions_wrong * negative_per_wrong) STORED,
  time_spent_minutes INTEGER,           -- NULL if no sectional timing
  marks_per_correct NUMERIC(4,2) NOT NULL,
  negative_per_wrong NUMERIC(4,2) NOT NULL DEFAULT 0,
  silly_mistakes INTEGER DEFAULT 0,
  concept_gaps INTEGER DEFAULT 0,
  time_pressure_errors INTEGER DEFAULT 0,
  UNIQUE(mock_id, section_key)
);

-- Computed mock summary view
CREATE VIEW mock_summaries AS
SELECT
  m.id,
  m.user_id,
  m.exam_config_id,
  ec.exam_name,
  ec.exam_category,
  ec.tier,
  ec.is_qualifying,
  m.mock_name,
  m.attempted_at,
  m.percentile,
  m.notes,
  SUM(ms.questions_attempted) AS total_attempted,
  SUM(ms.questions_correct) AS total_correct,
  SUM(ms.questions_wrong) AS total_wrong,
  SUM(ms.net_score) AS total_net_score,
  ROUND(
    SUM(ms.questions_correct)::NUMERIC / NULLIF(SUM(ms.questions_attempted), 0) * 100, 2
  ) AS overall_accuracy,
  SUM(ms.silly_mistakes) AS total_silly_mistakes,
  SUM(ms.concept_gaps) AS total_concept_gaps,
  SUM(ms.time_pressure_errors) AS total_time_pressure_errors
FROM mocks m
JOIN exam_configs ec ON ec.id = m.exam_config_id
LEFT JOIN mock_sections ms ON ms.mock_id = m.id
GROUP BY m.id, ec.exam_name, ec.exam_category, ec.tier, ec.is_qualifying;

-- User targets per exam type
CREATE TABLE user_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  exam_config_id UUID REFERENCES exam_configs(id) NOT NULL,
  target_percentile NUMERIC(5,2),
  target_score NUMERIC(8,2),
  exam_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, exam_config_id)
);
```

### Seeded Exam Configurations (JSON)

```json
[
  {
    "exam_name": "SSC CGL Tier 1",
    "exam_category": "SSC",
    "tier": "Tier1",
    "is_qualifying": true,
    "total_duration_minutes": 60,
    "has_sectional_timing": false,
    "sections": [
      { "name": "General Intelligence & Reasoning", "key": "reasoning",
        "total_questions": 25, "max_marks": 50,
        "marks_per_correct": 2, "negative_per_wrong": 0.5, "order": 1 },
      { "name": "General Awareness", "key": "ga",
        "total_questions": 25, "max_marks": 50,
        "marks_per_correct": 2, "negative_per_wrong": 0.5, "order": 2 },
      { "name": "Quantitative Aptitude", "key": "quant",
        "total_questions": 25, "max_marks": 50,
        "marks_per_correct": 2, "negative_per_wrong": 0.5, "order": 3 },
      { "name": "English Comprehension", "key": "english",
        "total_questions": 25, "max_marks": 50,
        "marks_per_correct": 2, "negative_per_wrong": 0.5, "order": 4 }
    ]
  },
  {
    "exam_name": "SBI PO Prelims",
    "exam_category": "Banking",
    "tier": "Prelims",
    "is_qualifying": false,
    "total_duration_minutes": 60,
    "has_sectional_timing": true,
    "sections": [
      { "name": "English Language", "key": "english",
        "total_questions": 30, "max_marks": 30,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 20, "order": 1 },
      { "name": "Quantitative Aptitude", "key": "quant",
        "total_questions": 35, "max_marks": 35,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 20, "order": 2 },
      { "name": "Reasoning Ability", "key": "reasoning",
        "total_questions": 35, "max_marks": 35,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 20, "order": 3 }
    ]
  },
  {
    "exam_name": "SBI PO Mains",
    "exam_category": "Banking",
    "tier": "Mains",
    "is_qualifying": false,
    "total_duration_minutes": 180,
    "has_sectional_timing": true,
    "sections": [
      { "name": "Reasoning & Computer Aptitude", "key": "reasoning",
        "total_questions": 45, "max_marks": 60,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 60, "order": 1 },
      { "name": "Data Analysis & Interpretation", "key": "di",
        "total_questions": 35, "max_marks": 60,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 45, "order": 2 },
      { "name": "General/Economy/Banking Awareness", "key": "ga",
        "total_questions": 40, "max_marks": 40,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 35, "order": 3 },
      { "name": "English Language", "key": "english",
        "total_questions": 35, "max_marks": 40,
        "marks_per_correct": 1, "negative_per_wrong": 0.25,
        "duration_minutes": 40, "order": 4 }
    ]
  }
]
```

---

## 9. Technical Stack

### Frontend
- **Framework:** Next.js 14 (App Router) — enables SSR for initial dashboard load, static generation for marketing pages
- **Styling:** Tailwind CSS with a custom design system (CSS variables for exam-type color coding)
- **Charts:** Recharts (primary — better React integration) + custom SVG for heatmap
- **State:** Zustand for global state (selected exam filter, date range, compare mode)
- **Forms:** React Hook Form + Zod for mock entry validation

### Backend / Database
- **BaaS:** Supabase — PostgreSQL with Row Level Security, instant REST and realtime APIs, built-in auth
- **Auth:** Supabase Auth (email/password + Google OAuth)
- **Score Calculation:** Done client-side using the exam config fetched at mount, with a server-side Edge Function for data integrity validation

### Infrastructure
- **Hosting:** Vercel (Next.js native deployment)
- **Analytics:** Posthog (privacy-friendly, self-hostable)
- **Error tracking:** Sentry

---

## 10. Technical Roadmap

### Phase 1 — Foundation (Weeks 1–4)

- Supabase project setup: schema migrations, RLS policies, seed data for all exam configs
- Auth flow: Sign up, Sign in, Google OAuth, protected routes
- Mock entry form: Exam selection → dynamic section fields → score auto-calculation → save
- Unified dashboard: Latest 5 mock cards
- Basic score trend chart (per exam)
- Deployment to Vercel

### Phase 2 — Analytics Core (Weeks 5–8)

- Accuracy vs Attempts scatter plot
- Sectional heatmap (custom SVG renderer)
- Error categorization input and stacked bar chart
- Percentile tracker with target line
- Section accuracy horizontal bar chart
- Analytics page filter controls (exam, date range)

### Phase 3 — Polish & Power Features (Weeks 9–12)

- Mock comparison (side-by-side UI)
- Top Insight callout (rule-based: detect largest accuracy drop, flag stagnant percentile)
- CSV export
- PWA manifest + service worker for mobile install
- Performance: React.memo, virtualized mock list, query caching with SWR
- Accessibility audit (WCAG 2.1 AA)

### Phase 4 — Growth (Weeks 13–16)

- Custom exam config creation
- Notes and tagging on individual question errors (micro-error tracking)
- Shareable performance report (read-only public link)
- Onboarding flow with demo data pre-loaded

---

## 11. Success Metrics

| Metric | Target (3 months post-launch) |
|---|---|
| Mock entries logged per active user/week | ≥ 3 |
| Day-7 retention | ≥ 40% |
| Analytics page visit rate | ≥ 60% of sessions |
| Mock entry time (from open to save) | < 90 seconds |
| Mobile usage share | ≥ 55% |

---

## Appendix A — Score Calculation Logic

```
net_score = (questions_correct × marks_per_correct) 
           - (questions_wrong × negative_per_wrong)

accuracy = questions_correct / questions_attempted × 100

attempt_rate = questions_attempted / total_questions × 100

// For SSC CGL Tier 1 (qualifying), only show pass/fail relative to cutoff
// For banking exams, show sectional cutoff adherence per section
```

## Appendix B — Heatmap Color Scale

The sectional heatmap uses a 5-step discrete color scale:

- 0–40%: Deep red — critical weakness
- 41–55%: Amber — needs work
- 56–70%: Yellow — average
- 71–85%: Light green — good
- 86–100%: Deep green — strong

This avoids continuous gradient rendering issues and makes mobile scanning faster.