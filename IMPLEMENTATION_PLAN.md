# Strategist: Predictive Academic Planner - Implementation Plan

## 1. Project Overview

**Purpose:** A comprehensive academic planning system that uses CIE (Continuous Internal Evaluation) scores to predict and calculate the minimum marks required in final exams to achieve target GPA.

**Core Functionality:**
- Track CIE scores across multiple subjects throughout the semester
- Calculate weighted performance metrics
- Predict required exam scores for target GPA achievement
- Visualize academic progress and timeline pressure
- Provide actionable insights for exam preparation

---

## 2. Database Schema Design

### 2.1 Core Tables

#### **subjects** (Existing)
```
id (PK)
subjectCode (UNIQUE)
subjectName
credits
targetGp (default: 8.00)
category (Core/Elective/Lab)
```

#### **examSchedule** (New)
```
id (PK)
subjectId (FK → subjects.id)
examDate
totalMarks (default: 100)
weightageInGpa (e.g., 40% for final exam)
examType (Midterm/Final/Supplementary)
```

#### **cieScores** (New - Continuous Internal Evaluation)
```
id (PK)
subjectId (FK → subjects.id)
studentId (FK → students.id)
cieType (Assignment/Quiz/Practical/Project)
marksObtained
totalMarks (e.g., 10, 20, etc.)
evaluationDate
weightage (percentage of CIE in final grade)
```

#### **students** (New - Optional for multi-user support)
```
id (PK)
studentName
studentId (UNIQUE)
email
enrollmentYear
createdAt
```

#### **examResults** (New)
```
id (PK)
subjectId (FK → subjects.id)
studentId (FK → students.id)
examScheduleId (FK → examSchedule.id)
marksObtained
marksOutOf
percentageScore
gradeObtained
createdAt
```

#### **syllabusProgress** (Existing - Enhanced)
```
id (PK)
subjectId (FK → subjects.id)
moduleNumber
topicName
status (Not Started/In Progress/Completed)
percentageCompleted (0-100)
lastRevisedDate
difficultyLevel (1-5)
estimatedHoursNeeded
hoursSpent
priority (Low/Medium/High)
```

#### **academicTarget** (New)
```
id (PK)
studentId (FK → students.id)
subjectId (FK → subjects.id)
targetGpa
minimumExamMarksRequired (calculated)
minimumPercentageRequired (calculated)
calculatedAt
```

---

## 3. Core Calculations & Business Logic

### 3.1 GPA Calculation Formula

```
Final Grade Percentage = (CIE Score × CIE_WEIGHTAGE) + (Exam Score × EXAM_WEIGHTAGE)
```

**Standard Weightage:**
- CIE (Internal): 40% (Assignments, Quizzes, Projects)
- Final Exam: 60%
- *Can be customized per institution*

### 3.2 Target GPA Calculation

**Algorithm to find minimum exam marks needed:**

```
Target GP: 8.0 (on scale of 10)
Current CIE Score: 35/40 = 87.5%
Final Exam Weightage: 60%
CIE Weightage: 40%

Final Grade Required = Target GP = 8.0
Final Grade = (CIE% × 0.40) + (Exam% × 0.60)
8.0 = (87.5 × 0.40) + (X × 0.60)
8.0 = 35 + (X × 0.60)
0.60X = 8.0 - 35
0.60X = -27  (This means target is already exceeded!)

OR if CIE = 6.0:
8.0 = (6.0 × 0.40) + (X × 0.60)
8.0 = 2.4 + (X × 0.60)
X = (8.0 - 2.4) / 0.60
X = 9.33/10 (out of 100, this is 93.3%)
```

### 3.3 Grade Mapping (Standard Indian System)

| GPA Range | Grade | Percentage Range |
|-----------|-------|------------------|
| 9.0-10.0 | A+ | 90-100 |
| 8.0-8.9  | A  | 80-89  |
| 7.0-7.9  | B+ | 70-79  |
| 6.0-6.9  | B  | 60-69  |
| 5.0-5.9  | C  | 50-59  |
| < 5.0    | F  | < 50   |

### 3.4 Subject Credit System Impact

```
GPA = Σ(Grade × Credits) / Σ(Credits)

Example:
Subject A: Grade 8.0, Credits 4 → 32 points
Subject B: Grade 7.5, Credits 3 → 22.5 points
Subject C: Grade 9.0, Credits 2 → 18 points
Total: 72.5 / 9 = 8.06 GPA
```

---

## 4. Key Features & Calculations

### 4.1 CIE Score Tracking
- **Input:** Individual CIE components (assignments, quizzes, practicals)
- **Output:** Overall CIE percentage for each subject
- **Calculation:** Sum of weighted CIE components

### 4.2 Required Exam Score Calculator
- **Input:** Target GPA, Current CIE score, Subject credits
- **Output:** Minimum exam marks/percentage needed
- **Formula:** Derived from final grade calculation

### 4.3 Exam Timeline Tracker
- **Input:** Exam schedule, current date
- **Output:** Days remaining until exam, urgency indicator
- **Color Coding:** Green (>30 days), Yellow (15-30 days), Red (<15 days)

### 4.4 Syllabus Progress vs Time
- **Input:** Topics covered, estimated hours per topic, days left
- **Output:** Coverage percentage, pace required to complete
- **Alert:** If on track or behind schedule

### 4.5 Subject Prioritization
- **Input:** Required exam marks, current CIE, days left, syllabus completion
- **Output:** Priority score (High/Medium/Low)
- **Logic:** Subjects with larger exam mark gaps get higher priority

---

## 5. UI Components Architecture

### 5.1 Dashboard Pages

#### **Home/Dashboard**
```
├── Quick Stats Card
│   ├── Overall GPA (current)
│   ├── Target GPA
│   ├── Subjects at Risk (< target)
│   └── Upcoming Exams (next 7 days)
│
├── Subject Cards Grid
│   ├── Subject Name & Code
│   ├── Current CIE Score (%)
│   ├── Required Exam Score (%)
│   ├── Progress Bar (CIE achievement)
│   └── Priority Badge
│
└── Timeline View
    └── Exam Schedule with countdown
```

#### **Subject Details Page**
```
├── Header
│   ├── Subject Code & Name
│   ├── Credits & Category
│   └── Target GP
│
├── CIE Score Breakdown Card
│   ├── Assignment Scores
│   ├── Quiz Scores
│   ├── Project Scores
│   ├── Overall CIE %
│   └── CIE Contribution to Final Grade
│
├── Required Exam Score Card
│   ├── Minimum required marks
│   ├── Minimum required percentage
│   ├── Current CIE contribution
│   ├── Visual gauge (target vs needed)
│   └── Calculation breakdown (collapsible)
│
├── Syllabus Progress Section
│   ├── Module-wise Progress Bars
│   ├── Topics Status (Not Started/In Progress/Completed)
│   ├── Percentage Completed
│   ├── Estimated Hours vs Hours Spent
│   └── Difficulty Level Indicator
│
├── Exam Timeline Section
│   ├── Exam Date
│   ├── Days Remaining (with color code)
│   ├── Pace Required
│   │   └── Hours needed per day to complete syllabus
│   └── Risk Indicator
│
└── Action Buttons
    └── Add CIE Score / Update Syllabus / View Analysis
```

#### **Analytics & Insights Page**
```
├── Performance by Subject (Bar Chart)
│   └── CIE Score vs Required Exam Score
│
├── Timeline Heatmap
│   ├── X-axis: Subjects
│   ├── Y-axis: Days until exam
│   ├── Color intensity: Risk level
│   └── Size: Subject credits
│
├── Syllabus Coverage vs Days Left
│   ├── Left side: Percentage of topics covered
│   ├── Right side: Days remaining
│   ├── Visual line chart showing pace
│   └── Recommendation if behind schedule
│
└── Predictive Outcome Cards
    ├── Best Case Scenario (if you score 100%)
    ├── Expected Case (if you score 80%)
    └── Worst Case (minimum passing)
```

### 5.2 Individual Components

#### **Progress Bar Component**
```
Features:
├── Current value indicator
├── Target value indicator
├── Color gradient (red → green)
├── Percentage text display
├── Tooltip on hover (detailed breakdown)
└── Animated transitions
```

#### **Exam Countdown Component**
```
Features:
├── Days remaining (large display)
├── Color coding (green/yellow/red)
├── Days breakdown (weeks/days format)
├── Exam date display
└── Pulse animation for urgency
```

#### **Syllabus Progress Tracker**
```
Features:
├── Topic-wise progress rows
├── Individual progress bars per topic
├── Status dropdown (Not Started → In Progress → Completed)
├── Hours spent vs estimated hours
├── Edit form (modal or inline)
└── Drag-to-reorder for prioritization
```

#### **Score Calculator Widget**
```
Features:
├── Input fields (CIE score, exam score, target GP)
├── Real-time calculation
├── Visual feedback
├── Clear explanation of calculation
└── Save result button
```

---

## 6. Implementation Phases

### **Phase 1: Database Foundation (Week 1)**
- [ ] Design and create database schema
- [ ] Add relationships and constraints
- [ ] Create migration files
- [ ] Seed sample data for testing

**Tables to create:**
- examSchedule
- cieScores
- students
- examResults
- academicTarget
- Update syllabusProgress

### **Phase 2: Server Actions & Logic (Week 2)**
- [ ] Build server actions for CIE score insertion/update
- [ ] Implement required exam score calculator
- [ ] Create academic target logic
- [ ] Build GPA calculation functions
- [ ] Create syllabus progress tracker
- [ ] Implement data validation

**Server Actions:**
- `addCieScore()`
- `calculateRequiredExamMarks()`
- `updateSyllabusProgress()`
- `fetchSubjectOverview()`
- `calculateSubjectGpa()`

### **Phase 3: Frontend Components (Week 3)**
- [ ] Create Dashboard page with overview cards
- [ ] Build Subject Details page with detailed metrics
- [ ] Create Analytics page with charts
- [ ] Build individual UI components (Progress bars, countdown, etc.)
- [ ] Implement form components (CIE entry, syllabus update)

**Components:**
- SubjectCard
- ProgressBar
- ExamCountdownCard
- SyllabusTrackerSection
- RequiredScoreCard
- AnalyticsDashboard

### **Phase 4: Integration & Polish (Week 4)**
- [ ] Connect frontend to server actions
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Create success/error notifications
- [ ] Optimize database queries
- [ ] Add data validation and user feedback

### **Phase 5: Testing & Deployment (Week 5)**
- [ ] Unit tests for calculation logic
- [ ] Integration tests
- [ ] User acceptance testing
- [ ] Performance optimization
- [ ] Documentation
- [ ] Deployment to production

---

## 7. Data Flow Diagram

```
┌──────────────────────┐
│   Student Input      │
├──────────────────────┤
│ • CIE Scores        │
│ • Exam Results      │
│ • Target GPA        │
│ • Syllabus Progress │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────┐
│   Database (PostgreSQL)      │
├──────────────────────────────┤
│ • subjects                   │
│ • cieScores                  │
│ • examResults                │
│ • syllabusProgress           │
│ • academicTarget             │
│ • examSchedule               │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│   Calculation Engine             │
├──────────────────────────────────┤
│ • GPA Calculator                 │
│ • Required Exam Marks Calculator │
│ • Progress Analyzer              │
│ • Priority Scorer                │
└──────────┬───────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│   Frontend (Next.js + React)            │
├─────────────────────────────────────────┤
│ • Dashboard                             │
│ • Subject Details                       │
│ • Analytics                             │
│ • Progress Visualization (Charts, Bars) │
│ • Notifications & Alerts                │
└─────────────────────────────────────────┘
```

---

## 8. Technical Stack

**Frontend:**
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Chart.js or Recharts (for analytics)

**Backend:**
- Next.js Server Actions
- Drizzle ORM

**Database:**
- PostgreSQL (via connection pool)

**Development:**
- Biome (Linting & Formatting)
- Drizzle Kit (Migrations)

---

## 9. Key Calculations Reference

### 9.1 CIE Percentage Calculation
```typescript
const ciePercentage = (totalCieMarksObtained / totalCieMarksAvailable) * 100;
```

### 9.2 Required Exam Score Formula
```typescript
const requiredExamMarks = (targetGpa - (ciePercentage/100 * 0.40)) / 0.60;
const requiredExamPercentage = (requiredExamMarks / 100) * 100;
```

### 9.3 Subject GPA Calculation
```typescript
const subjectGpa = (ciePercentage/100 * 0.40) + (examPercentage/100 * 0.60);
```

### 9.4 Overall GPA Calculation
```typescript
const totalPoints = subjects.reduce((sum, subject) => 
  sum + (subject.subjectGpa * subject.credits), 0);
const overallGpa = totalPoints / totalCredits;
```

### 9.5 Days Until Exam
```typescript
const daysRemaining = Math.ceil((examDate - currentDate) / (1000 * 60 * 60 * 24));
```

### 9.6 Required Daily Study Hours
```typescript
const remainingTopics = totalTopics - completedTopics;
const requiredHoursPerDay = (remainingTopics * estimatedHoursPerTopic) / daysRemaining;
```

---

## 10. Success Metrics

- ✅ All CIE scores tracked accurately
- ✅ Required exam score calculated within 2 decimal places
- ✅ Dashboard loads in < 2 seconds
- ✅ Progress bars update in real-time
- ✅ Alert system triggers correctly (< 15 days warning)
- ✅ User can add/update CIE scores within 3 clicks
- ✅ Syllabus progress tracking is intuitive
- ✅ Analytics provide actionable insights

---

## 11. Future Enhancements

- [ ] **Predictive Alerts:** AI-based prediction if student is likely to miss target
- [ ] **Study Recommendations:** Personalized study materials based on weak topics
- [ ] **Peer Comparison:** Anonymous comparison with class average (optional)
- [ ] **Mobile App:** Flutter or React Native mobile version
- [ ] **Integration:** Connect with college portal for automatic score import
- [ ] **Export:** Generate PDF performance reports
- [ ] **Multi-Semester:** Track progress across multiple semesters
- [ ] **Weighted Subject Importance:** Calculate cumulative GPA with subject importance
- [ ] **Study Groups:** Collaborative features for group studying
- [ ] **Notifications:** Email/SMS alerts for upcoming exams and targets

---

## 12. Risk & Mitigation

| Risk | Mitigation |
|------|-----------|
| Data entry errors | Input validation + confirmation screens |
| Incorrect calculations | Unit tests + sample data verification |
| Performance issues | Database indexing + query optimization |
| User confusion on metrics | Clear UI labels + tooltip explanations |
| Data loss | Regular backups + transaction handling |
| Scale issues (many subjects) | Pagination + lazy loading in frontend |

---

## Appendix: Sample Data Structure

### Example Subject
```json
{
  "id": 1,
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "credits": 4,
  "targetGp": 8.5,
  "category": "Core"
}
```

### Example CIE Score
```json
{
  "id": 1,
  "subjectId": 1,
  "cieType": "Assignment",
  "marksObtained": 18,
  "totalMarks": 20,
  "evaluationDate": "2026-03-10",
  "weightage": 15
}
```

### Example Required Score Calculation
```json
{
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "currentCiePercentage": 85,
  "cieContribution": 34,
  "targetGpa": 8.5,
  "requiredExamPercentage": 88.33,
  "requiredExamMarks": 88.33,
  "difficultyLevel": "Medium",
  "daysRemaining": 22
}
```

---

**Document Version:** 1.0  
**Last Updated:** March 15, 2026  
**Status:** Ready for Implementation
