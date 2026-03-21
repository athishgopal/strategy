# Phase 2: Quick Reference Card

## Server Actions API

### Import All Actions
```typescript
import {
  addCieScore,
  addExamResult,
  updateSyllabusProgress,
  calculateAcademicTarget,
  fetchSubjectOverview,
  calculateSubjectGpaAction,
  fetchCieScoresAction,
} from "@/app/actions/academics";
```

---

## 1️⃣ Add CIE Score

**Call:** `addCieScore(data)`

**Parameters:**
```typescript
{
  subjectId: number;
  studentId: number;
  cieType: "Assignment" | "Quiz" | "Practical" | "Project";
  marksObtained: number;
  totalMarks: number;
  evaluationDate: string; // ISO date format
  weightage: number;
}
```

**Returns:**
```typescript
{
  success: boolean;
  message?: string;
  data?: CieScore;
  errors?: string[];
}
```

**Effect:** Auto-updates academic target

---

## 2️⃣ Add Exam Result

**Call:** `addExamResult(data)`

**Parameters:**
```typescript
{
  subjectId: number;
  studentId: number;
  examScheduleId: number;
  marksObtained: number;
  marksOutOf: number;
}
```

**Returns:**
```typescript
{
  success: boolean;
  data?: {
    ...
    percentageScore: string; // Auto-calculated
    gradeObtained: string;   // Auto-calculated
  };
  errors?: string[];
}
```

**Grades:** A+ (90-100), A (80-89), B+ (70-79), B (60-69), C (50-59), F (<50)

---

## 3️⃣ Update Syllabus Progress

**Call:** `updateSyllabusProgress(data)`

**Parameters:**
```typescript
{
  id: number;                    // Syllabus tracker ID
  percentageCompleted?: number;  // 0-100
  hoursSpent?: number;           // >= 0
  status?: "Not Started" | "In Progress" | "Completed";
}
```

**Returns:**
```typescript
{
  success: boolean;
  data?: SyllabusTracker;
  errors?: string[];
}
```

---

## 4️⃣ Calculate Academic Target

**Call:** `calculateAcademicTarget(subjectId, studentId, targetGpa?)`

**Parameters:**
```typescript
subjectId: number;         // Subject ID
studentId: number;         // Student ID
targetGpa?: number;        // 0-10 (optional, defaults to subject's target)
```

**Returns:**
```typescript
{
  success: boolean;
  data?: {
    targetGpa: number;
    currentCiePercentage: number;
    requiredExamMarks: number;
    isPossible: boolean;
  };
  errors?: string[];
}
```

---

## 5️⃣ Fetch Subject Overview

**Call:** `fetchSubjectOverview(subjectId, studentId)`

**Parameters:**
```typescript
subjectId: number;
studentId: number;
```

**Returns:**
```typescript
{
  success: boolean;
  data?: {
    subject: {
      id: number;
      code: string;
      name: string;
      targetGpa: number;
    };
    cieStatus: {
      percentage: number;
      total: 40;  // CIE weightage
    };
    examStatus: {
      percentage: number | null;
      requiredPercentage: number;
      isPossible: boolean;
      daysRemaining: number | null;
      riskLevel: "critical" | "high" | "medium" | "low" | null;
    };
    syllabusStatus: {
      totalTopics: number;
      completedTopics: number;
      completionPercentage: number;
      items: SyllabusTracker[];
    };
  };
  errors?: string[];
}
```

---

## 6️⃣ Calculate Subject GPA

**Call:** `calculateSubjectGpaAction(subjectId, studentId)`

**Parameters:**
```typescript
subjectId: number;
studentId: number;
```

**Returns:**
```typescript
{
  success: boolean;
  data?: {
    gpa: number;              // 0-10
    grade: string;            // A+, A, B+, B, C, F
    ciePercentage: number;
    examPercentage: number;
    isExamTaken: boolean;
  };
  errors?: string[];
}
```

---

## 7️⃣ Fetch CIE Scores

**Call:** `fetchCieScoresAction(subjectId, studentId)`

**Parameters:**
```typescript
subjectId: number;
studentId: number;
```

**Returns:**
```typescript
{
  success: boolean;
  data?: CieScore[];
  errors?: string[];
}
```

---

## Calculations Reference

### GPA Formula
```
Final Grade % = (CIE% × 0.40) + (Exam% × 0.60)
GPA = Final Grade % ÷ 10
```

### Required Exam Marks
```
Required Exam % = (Target GPA × 10 - CIE% × 0.40) ÷ 0.60
Required Marks = Required Exam % × Total Marks ÷ 100
```

### Overall GPA
```
Overall GPA = Σ(Subject GPA × Credits) ÷ Σ(Total Credits)
```

### Days Remaining
```
Days = Math.ceil((Exam Date - Today) ÷ 86400000 ms)
```

---

## Utility Functions

### From `src/lib/calculations.ts`
```typescript
// Percentage calculations
calculateCiePercentage(obtained, total) → number
calculateExamPercentage(obtained, total) → number
calculateFinalGradePercentage(ciePercent, examPercent) → number

// GPA calculations
percentageToGpa(percentage) → number
gpaToGrade(gpa) → string
calculateSubjectGpa(ciePercent, examPercent) → number
calculateOverallGpa(subjects: {gpa, credits}[]) → number

// Required marks
calculateRequiredExamPercentage(targetGpa, ciePercent) → {percentage, isPossible}
calculateRequiredExamMarks(targetGpa, ciePercent, totalMarks) → {marks, isPossible}

// Utility
calculateDaysRemaining(examDate, currentDate?) → number
calculateRiskLevel(daysRemaining) → "critical" | "high" | "medium" | "low"
calculateSubjectPriorityScore(reqExam, cie, days, syllabusCompletion) → 0-100
```

### From `src/utils/validation.ts`
```typescript
validateCieScoreInput(data) → ValidationResult
validateExamResultInput(data) → ValidationResult
validateSyllabusProgressInput(data) → ValidationResult
validateAcademicTargetInput(data) → ValidationResult
sanitizeDecimal(value, precision?) → number
validateEmail(email) → boolean
validateSubjectCode(code) → boolean
```

### From `src/lib/db-helpers.ts`
```typescript
// Fetchers
getSubjectById(id) → Subject | null
getStudentById(id) → Student | null
getExamSchedule(subjectId) → ExamSchedule | null
getAcademicTarget(subjectId, studentId) → AcademicTarget | null

// Aggregators
calculateTotalCieMarks(subjectId, studentId) → {obtained, total, percentage}
getSubjectStatistics(subjectId, studentId) → SubjectStatistics | null
getStudentPerformance(studentId) → StudentPerformance

// Existence checks
subjectExists(subjectId) → boolean
studentExists(studentId) → boolean
```

---

## Error Handling Template

```typescript
const result = await addCieScore({...});

if (!result.success) {
  result.errors.forEach(error => {
    // Show error to user
    console.error(error);
  });
} else {
  // Success - refresh UI
  console.log(result.data);
}
```

---

## Risk Levels Color Coding

| Level | Days | Color | Icon |
|-------|------|-------|------|
| Critical | < 7 | 🔴 Red | ⚠️ |
| High | 7-15 | 🟠 Orange | ⬆️ |
| Medium | 15-30 | 🟡 Yellow | ➡️ |
| Low | > 30 | 🟢 Green | ✅ |

---

## Common Patterns

### Pattern 1: Add CIE then Calculate Target
```typescript
// CIE is added
const addResult = await addCieScore(...);

// Target is auto-calculated, but optionally recalculate:
if (addResult.success) {
  const targetResult = await calculateAcademicTarget(subjectId, studentId);
}
```

### Pattern 2: Load Subject Dashboard
```typescript
const overview = await fetchSubjectOverview(subjectId, studentId);
if (overview.success) {
  // Display all metrics from single call
  displayCieStatus(overview.data.cieStatus);
  displayExamStatus(overview.data.examStatus);
  displaySyllabusStatus(overview.data.syllabusStatus);
}
```

### Pattern 3: Complete Exam Entry Flow
```typescript
// 1. Add exam result
const examResult = await addExamResult(...);

// 2. Re-calculate GPA
const gpaResult = await calculateSubjectGpaAction(subjectId, studentId);

// 3. Refresh overview
const overview = await fetchSubjectOverview(subjectId, studentId);

// 4. Display all updated metrics
```

---

## Tips & Best Practices

1. **Always check `result.success` before accessing `result.data`**
2. **Display `result.errors` array to user for validation feedback**
3. **Cache `fetchSubjectOverview()` results to avoid repeated queries**
4. **Use React Query or similar for automatic refetching/caching**
5. **Group related mutations (CIE + Target calculation) in components**
6. **Show loading states while server action is executing**
7. **Validate on frontend before calling server (for UX)**
8. **Handle offline scenarios gracefully**

---

## Schema Constants

```typescript
// CIE Types
"Assignment" | "Quiz" | "Practical" | "Project"

// Exam Types
"Midterm" | "Final" | "Supplementary"

// Status
"Not Started" | "In Progress" | "Completed"

// Priority
"Low" | "Medium" | "High"

// Weightages (fixed)
CIE: 40%
Exam: 60%

// Default Values
targetGp: 8.00
examWeightage: 60.00
examTotalMarks: 100
hoursSpent: 0
percentageCompleted: 0
Status: "Not Started"
```

---

**Last Updated:** March 18, 2026  
**Phase:** 2 - Server Actions & Logic  
**Status:** ✅ Complete and Ready for Phase 3
