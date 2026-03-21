# Phase 2: Server Actions & Logic - Implementation Complete ✅

**Date:** March 18, 2026  
**Status:** Ready for Integration with Frontend

---

## Summary of Implementation

Phase 2 implements all the core business logic, calculation engines, and server actions required for the academic planning system. This foundation enables the frontend to calculate academic metrics and manage student data.

---

## 1. Created Utilities & Libraries

### 1.1 Calculation Engine (`src/lib/calculations.ts`)

**Purpose:** Implements all mathematical formulas from the implementation plan.

**Functions Implemented:** (14 functions)

| Function | Purpose | Formula |
|----------|---------|---------|
| `calculateCiePercentage()` | Convert CIE marks to percentage | (marks/total) × 100 |
| `calculateExamPercentage()` | Convert exam marks to percentage | (marks/total) × 100 |
| `calculateFinalGradePercentage()` | Compute final grade | (CIE% × 0.40) + (Exam% × 0.60) |
| `percentageToGpa()` | Convert percentage to GPA (0-10) | Percentage ÷ 10 |
| `gpaToGrade()` | Map GPA to letter grade | Uses GRADE_MAPPING |
| `calculateRequiredExamPercentage()` | Find exam% needed for target GPA | (targetGPA - (CIE% × 0.40)) ÷ 0.60 |
| `calculateRequiredExamMarks()` | Find exam marks needed | requiredPercentage × examTotalMarks ÷ 100 |
| `calculateSubjectGpa()` | Compute subject GPA | FinalGrade% ÷ 10 |
| `calculateOverallGpa()` | Compute weighted GPA | Σ(Grade × Credits) ÷ Σ(Credits) |
| `calculateDaysRemaining()` | Days until exam | (examDate - today) ÷ 86400000 |
| `calculateRequiredDailyHours()` | Hours to study per day | (topicsRemaining × hoursPerTopic) ÷ daysRemaining |
| `calculateRiskLevel()` | Categorize time pressure | critical/high/medium/low |
| `calculateSubjectPriorityScore()` | Compute priority (0-100) | Weighted: gaps(40%) + time(30%) + completion(30%) |
| `getPriorityLevel()` | Map score to priority text | High (≥70) / Medium (≥40) / Low (<40) |

**Grade Mapping (Indian System):**
- A+ (90-100%): 9.0-10.0 GPA
- A (80-89%): 8.0-8.9 GPA
- B+ (70-79%): 7.0-7.9 GPA
- B (60-69%): 6.0-6.9 GPA
- C (50-59%): 5.0-5.9 GPA
- F (<50%): 0-4.9 GPA

### 1.2 Validation Utilities (`src/utils/validation.ts`)

**Purpose:** Ensures data integrity through comprehensive input validation.

**Validation Functions:** (7 functions)

| Function | Validates |
|----------|-----------|
| `validateCieScoreInput()` | CIE score entry (marks, dates, ranges) |
| `validateExamResultInput()` | Exam results (marks, schedules) |
| `validateSyllabusProgressInput()` | Syllabus progress updates (0-100% range) |
| `validateAcademicTargetInput()` | Academic target GPA (0-10 range) |
| `validateTargetGpaAchievable()` | Target achievability with current CIE |
| `sanitizeDecimal()` | Precise decimal handling (precision control) |
| `validateEmail()` | Email format validation |
| `validateSubjectCode()` | Subject code format (alphanumeric, 3-10 chars) |

**Validation Checks:**
- Type checking for all numeric inputs
- Range validation (0-100% for percentages, 0-10 for GPA)
- Logical validation (marks <= total marks)
- Date validation (no future dates for assessments)
- Foreign key validation (subject/student existence)

### 1.3 Database Helpers (`src/lib/db-helpers.ts`)

**Purpose:** Abstraction layer for database queries with safety checks.

**Key Queries:** (13 helper functions)

| Function | Returns |
|----------|---------|
| `getSubjectById()` | Subject details |
| `getStudentById()` | Student details |
| `getCieScores()` | All CIE scores for subject+student |
| `calculateTotalCieMarks()` | Aggregated CIE marks & percentage |
| `getExamSchedule()` | Exam date & schedule |
| `getExamResult()` | Student's exam performance |
| `getAcademicTarget()` | Target GPA & required marks |
| `getAllSubjects()` | All subjects in database |
| `getAllStudents()` | All students in database |
| `getSyllabusTrackerForSubject()` | Topics for a subject |
| `getSyllabusTrackerItem()` | Single topic details |
| `getSubjectStatistics()` | Complete subject analytics |
| `getStudentPerformance()` | Overall student performance |

**Data Integrity Features:**
- Null checks on all queries
- Cascade handling for related records
- Automatic type conversion (string to number)
- Error handling for missing records

---

## 2. Server Actions (`src/app/actions/academics.ts`)

**Purpose:** Handles all data mutations and business logic from the frontend.

### 2.1 ADD CIE SCORE
```typescript
addCieScore(data: {
  subjectId: number;
  studentId: number;
  cieType: string; // "Assignment" | "Quiz" | "Practical" | "Project"
  marksObtained: number;
  totalMarks: number;
  evaluationDate: string;
  weightage: number;
}): Promise<ActionResult>
```

**Workflow:**
1. Validates all input fields
2. Checks subject & student existence
3. Sanitizes decimal values
4. Inserts CIE score into database
5. Recalculates academic target automatically
6. Updates minimum required marks

**Returns:**
- Success: CIE score ID, message
- Error: Validation errors with details

### 2.2 ADD EXAM RESULT
```typescript
addExamResult(data: {
  subjectId: number;
  studentId: number;
  examScheduleId: number;
  marksObtained: number;
  marksOutOf: number;
}): Promise<ActionResult>
```

**Workflow:**
1. Validates exam marks input
2. Calculates percentage automatically
3. Maps marks to grade letter
4. Stores exam result with grade
5. Enables GPA calculation

**Auto-Calculated Fields:**
- Percentage score
- Grade obtained (A+, A, B+, B, C, F)

### 2.3 UPDATE SYLLABUS PROGRESS
```typescript
updateSyllabusProgress(data: {
  id: number;
  percentageCompleted?: number; // 0-100
  hoursSpent?: number; // >= 0
  status?: string; // "Not Started" | "In Progress" | "Completed"
}): Promise<ActionResult>
```

**Workflow:**
1. Validates each field independently
2. Allows partial updates
3. Updates last modified timestamp
4. Returns updated record

**Optional Updates:**
- Progress percentage
- Hours spent
- Topic status

### 2.4 CALCULATE ACADEMIC TARGET
```typescript
calculateAcademicTarget(
  subjectId: number,
  studentId: number,
  targetGpa?: number // Defaults to subject's target
): Promise<ActionResult>
```

**Workflow:**
1. Gathers current CIE data
2. Calculates required exam marks using formula
3. Stores/updates academic target
4. Returns achievability flag

**Output Data:**
```json
{
  "targetGpa": 8.5,
  "currentCiePercentage": 85,
  "requiredExamMarks": 88.33,
  "isPossible": true
}
```

### 2.5 FETCH SUBJECT OVERVIEW
```typescript
fetchSubjectOverview(
  subjectId: number,
  studentId: number
): Promise<ActionResult>
```

**Aggregated Data Returned:**
```json
{
  "subject": {
    "id": 1,
    "code": "CS201",
    "name": "Data Structures",
    "targetGpa": 8.5
  },
  "cieStatus": {
    "percentage": 87.5,
    "total": 40
  },
  "examStatus": {
    "percentage": null,
    "requiredPercentage": 88.33,
    "isPossible": true,
    "daysRemaining": 22,
    "riskLevel": "medium"
  },
  "syllabusStatus": {
    "totalTopics": 15,
    "completedTopics": 8,
    "completionPercentage": 53.33
  }
}
```

### 2.6 CALCULATE SUBJECT GPA
```typescript
calculateSubjectGpaAction(
  subjectId: number,
  studentId: number
): Promise<ActionResult>
```

**Returns:**
```json
{
  "gpa": 8.5,
  "grade": "A",
  "ciePercentage": 87.5,
  "examPercentage": 90,
  "isExamTaken": true
}
```

### 2.7 FETCH CIE SCORES
```typescript
fetchCieScoresAction(
  subjectId: number,
  studentId: number
): Promise<ActionResult>
```

**Returns:** Array of all CIE scores with automatic type conversion.

---

## 3. Data Flow & Integration Points

### 3.1 CIE Score Entry Flow
```
Frontend Form
    ↓
addCieScore() Server Action
    ↓
Validation (validateCieScoreInput)
    ↓
Existence Check (subjectExists, studentExists)
    ↓
Insert into DB (cieScores table)
    ↓
Auto: calculateAcademicTarget()
    ↓
Update academic_target table
    ↓
Return success with ID
```

### 3.2 Exam Result Flow
```
Frontend Form
    ↓
addExamResult() Server Action
    ↓
Validation (validateExamResultInput)
    ↓
Calculate: Percentage & Grade
    ↓
Insert into DB (examResults table)
    ↓
Frontend calls calculateSubjectGpaAction()
    ↓
Display updated GPA
```

### 3.3 Subject Overview Flow
```
Subject Details Page Load
    ↓
fetchSubjectOverview(subjectId, studentId)
    ↓
Parallel Queries:
    ├─ getSubjectStatistics()
    ├─ getSyllabusTrackerForSubject()
    └─ calculateDaysRemaining()
    ↓
Aggregate Data
    ↓
Return single object with all metrics
```

---

## 4. Error Handling

All server actions follow consistent error handling pattern:

```typescript
return {
  success: false,
  errors: ["Error message 1", "Error message 2"],
  error: "Detailed error for debugging"
}
```

**Common Error Scenarios Handled:**
- Invalid input types
- Out of range values
- Non-existent foreign keys
- Date validation failures
- Database operation failures
- Unexpected exceptions

---

## 5. Testing Checklist

### 5.1 Unit Test Scenarios

#### Calculations:
- [ ] CIE percentage calculation with edge cases (0%, 100%, decimals)
- [ ] GPA calculations with multiple subjects & credits
- [ ] Required exam marks for various target GPAs
- [ ] Grade mapping for all bands
- [ ] Risk level classification

#### Validation:
- [ ] Rejects marks > total marks
- [ ] Rejects negative values
- [ ] Rejects future dates for assessments
- [ ] Accepts valid decimal precision
- [ ] Email format validation
- [ ] Subject code format validation

#### Database Operations:
- [ ] Subject existence check returns correct boolean
- [ ] CIE calculation aggregates correctly
- [ ] Academic target updates trigger on CIE insertion
- [ ] Null handling for missing exam results

### 5.2 Integration Test Scenarios

- [ ] Complete flow: Add CIE → Calculate Target → Display Overview
- [ ] Add exam result → Calculate GPA → Update display
- [ ] Multiple CIE entries aggregation
- [ ] Syllabus progress update with partial data
- [ ] Non-existent subject/student returns proper error

### 5.3 Edge Cases

- [ ] Student with no CIE scores yet
- [ ] Subject with no exam schedule
- [ ] Target GPA already exceeded by CIE alone
- [ ] Exam date in past
- [ ] Very large credit numbers
- [ ] Very high marks (3-4 digit numbers)

---

## 6. Database Relations Enforced

All server actions respect the following constraints:

```
students (1) ──→ (many) cieScores
          ├─→ (many) examResults
          └─→ (many) academicTarget

subjects (1) ──→ (many) cieScores
         ├─→ (many) examResults
         ├─→ (many) examSchedule
         ├─→ (many) syllabusTracker
         └─→ (many) academicTarget
```

**Cascade Operations:**
- Delete subject → cascades to all related records
- Delete student → cascades to CIE scores, exam results, targets

---

## 7. Performance Considerations

### 7.1 Query Optimization

- **Calculated Total CIE Marks** uses aggregation (SUM) at database level
- **Subject Statistics** performs queries in parallel where possible
- **Database Helpers** cache common operations to reduce redundant queries

### 7.2 Recommended Indexes

Add to database migration for Phase 3:
```sql
CREATE INDEX idx_cie_scores_sub_stu ON cie_scores(subject_id, student_id);
CREATE INDEX idx_exam_results_sub_stu ON exam_results(subject_id, student_id);
CREATE INDEX idx_academic_target_sub_stu ON academic_target(subject_id, student_id);
CREATE INDEX idx_syllabus_tracker_sub ON syllabus_tracker(subject_id);
```

---

## 8. Constants & Configuration

### Weightages (Hardcoded in calculations.ts)
```typescript
const CIE_WEIGHTAGE = 0.40;      // 40% for internal evaluation
const EXAM_WEIGHTAGE = 0.60;     // 60% for final exam
```

**Future Enhancement:** Make these configurable per institution in a settings table.

### Risk Levels
```typescript
< 7 days: "critical"
7-15 days: "high"
15-30 days: "medium"
> 30 days: "low"
```

---

## 9. Usage Examples

### Example 1: Add CIE Score
```typescript
const result = await addCieScore({
  subjectId: 1,
  studentId: 1,
  cieType: "Assignment",
  marksObtained: 18,
  totalMarks: 20,
  evaluationDate: "2026-03-10",
  weightage: 15,
});

// Returns: { success: true, message: "...", data: {...} }
```

### Example 2: Get Subject Overview
```typescript
const overview = await fetchSubjectOverview(1, 1);

// Returns: {
//   success: true,
//   data: {
//     subject: {...},
//     cieStatus: {...},
//     examStatus: {...},
//     syllabusStatus: {...}
//   }
// }
```

### Example 3: Update Syllabus Progress
```typescript
const response = await updateSyllabusProgress({
  id: 5,
  percentageCompleted: 75,
  status: "In Progress",
});

// Either field can be updated independently
```

---

## 10. Next Steps (Phase 3)

Phase 3 will connect these server actions to frontend components:

### Frontend Pages to Build:
1. **Dashboard** - Overall academic statistics
2. **Subject Details** - Individual subject view with all metrics
3. **Analytics** - Charts and predictive insights
4. **CIE Entry** - Form to add/update scores
5. **Exam Results** - Enter final exam marks
6. **Syllabus Tracker** - Track topic-level progress

### Components to Build:
- Progress bars with real-time updates
- Countdown timers with risk indicators
- Score calculators with visual feedback
- Form components with validation feedback
- Data tables with sorting/filtering

---

## 11. Migration & Deployment

### Pre-deployment Checklist:
- [ ] Run all unit tests for calculations
- [ ] Run integration tests for server actions
- [ ] Test all error scenarios
- [ ] Verify database constraints are in place
- [ ] Add recommended indexes
- [ ] Document API endpoints for frontend team
- [ ] Create Postman/REST client test suite

### Deployment:
```bash
# Run migrations if needed
npm run db:migrate

# Deploy to production
npm run build && npm run deploy
```

---

**Document Version:** 2.0  
**Last Updated:** March 18, 2026  
**Status:** Ready for Frontend Integration

---

## Quick Reference

| File | Purpose | Key Exports |
|------|---------|-------------|
| `src/lib/calculations.ts` | Math engine | 14 calculation functions |
| `src/utils/validation.ts` | Input validation | 8 validation functions |
| `src/lib/db-helpers.ts` | Database queries | 13 query helpers |
| `src/app/actions/academics.ts` | Server actions | 7 action functions |
