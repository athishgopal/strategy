# Phase 3 Components - Quick Reference

## 🎨 Reusable UI Components

### 1. ProgressBar
**Purpose:** Display progress with color-coded feedback

```tsx
import ProgressBar from '@/components/ProgressBar';

<ProgressBar
  current={85}
  target={100}
  percentage={85}
  label="CIE Score"
  size="md"
  showValue={true}
/>
```

**Props:**
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| current | number | - | Current value |
| target | number | - | Target value |
| percentage | number | - | Percentage (0-100) |
| label | string | undefined | Display label |
| size | 'sm' \| 'md' \| 'lg' | 'md' | Bar height |
| showValue | boolean | true | Show percentage |

**Colors:** Green (90%+) → Yellow → Red (<50%)

---

### 2. ExamCountdownCard
**Purpose:** Display exam details with countdown timer

```tsx
import ExamCountdownCard from '@/components/ExamCountdownCard';

<ExamCountdownCard
  examDate={new Date(2026, 3, 9)}
  subjectCode="CS201"
  subjectName="Data Structures"
  examType="Final"
/>
```

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| examDate | Date | Yes | Exam date |
| subjectCode | string | Yes | Subject code (e.g., CS201) |
| subjectName | string | Yes | Full subject name |
| examType | string | No | Midterm/Final/Supplementary |

**Risk Levels:** CRITICAL (≤7d) → HIGH (8-15d) → MEDIUM (16-30d) → LOW (>30d)

---

### 3. SubjectCard
**Purpose:** Subject summary card for grid layout

```tsx
import SubjectCard from '@/components/SubjectCard';

<SubjectCard
  subjectId={1}
  subjectCode="CS201"
  subjectName="Data Structures"
  credits={4}
  currentCiePercentage={85}
  requiredExamPercentage={88.33}
  targetGpa={8.5}
  priority="High"
  riskLevel="high"
  daysRemaining={22}
/>
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| subjectId | number | Subject ID for navigation |
| subjectCode | string | Subject code |
| subjectName | string | Subject name |
| credits | number | Course credits |
| currentCiePercentage | number | Current CIE % |
| requiredExamPercentage | number | Required exam % |
| targetGpa | number | Target GPA |
| priority | 'High' \| 'Medium' \| 'Low' | Priority level |
| riskLevel | 'critical' \| 'high' \| 'medium' \| 'low' | Risk level |
| daysRemaining | number | Days until exam |

**Features:** Clickable card → links to `/subjects/{subjectId}`

---

### 4. RequiredScoreCard
**Purpose:** Detailed required exam score breakdown

```tsx
import RequiredScoreCard from '@/components/RequiredScoreCard';

<RequiredScoreCard
  currentCiePercentage={85}
  targetGpa={8.5}
  requiredExamPercentage={88.33}
  requiredExamMarks={88.33}
  cieContribution={3.4}
  examContribution={5.3}
  isTargetAchievable={true}
  difficultyLevel="Medium"
/>
```

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| currentCiePercentage | number | Current CIE % |
| targetGpa | number | Target GPA (e.g., 8.5) |
| requiredExamPercentage | number | Required exam % |
| requiredExamMarks | number | Required marks out of 100 |
| cieContribution | number | CIE points contribution (0-4) |
| examContribution | number | Exam points contribution (0-6) |
| isTargetAchievable | boolean | Feasibility indicator |
| difficultyLevel | 'Easy' \| 'Medium' \| 'Hard' | Subject difficulty |

**Features:** Full grade calculation breakdown, achievability assessment

---

### 5. SyllabusTrackerSection
**Purpose:** Track topic-wise syllabus progress

```tsx
import SyllabusTrackerSection from '@/components/SyllabusTrackerSection';

<SyllabusTrackerSection
  subjectCode="CS201"
  topics={topicsArray}
  totalTopics={5}
  completedTopics={2}
  overallPercentage={40}
  daysRemaining={22}
  onUpdateTopic={handleUpdate}
/>
```

**Topic Object:**
```typescript
{
  id: number;
  moduleNumber: number;
  topicName: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  percentageCompleted: number;
  difficultyLevel: number (1-5);
  estimatedHoursNeeded: number;
  hoursSpent: number;
  priority: 'Low' | 'Medium' | 'High';
}
```

**Features:** Expandable topics, hours tracking, daily pace calculation

---

## ✏️ Form Components

### 6. CieScoreForm
**Purpose:** Add CIE assessment scores

```tsx
import CieScoreForm from '@/components/CieScoreForm';

<CieScoreForm
  subjectId={1}
  subjectCode="CS201"
  subjectName="Data Structures"
  onSubmit={async (data) => {
    // Call server action: addCieScore(subjectId, data)
    console.log(data);
  }}
  isLoading={false}
/>
```

**Submit Data:**
```typescript
{
  marksObtained: number;
  totalMarks: number;
  cieType: 'Assignment' | 'Quiz' | 'Practical' | 'Project';
}
```

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| subjectId | number | Yes | Subject ID |
| subjectCode | string | Yes | Subject code |
| subjectName | string | Yes | Subject name |
| onSubmit | Function | Yes | Async submit handler |
| isLoading | boolean | No | Loading state |

**Features:** Input validation, percentage display, error handling, success notifications

---

### 7. SyllabusProgressForm
**Purpose:** Update syllabus topic progress

```tsx
import SyllabusProgressForm from '@/components/SyllabusProgressForm';

<SyllabusProgressForm
  topicId={1}
  topicName="Arrays and Linked Lists"
  moduleNumber={1}
  currentStatus="In Progress"
  currentPercentage={60}
  currentHoursSpent={7}
  estimatedHours={12}
  onSubmit={async (data) => {
    // Call server action: updateSyllabusProgress(topicId, data)
    console.log(data);
  }}
  isLoading={false}
/>
```

**Submit Data:**
```typescript
{
  status: 'Not Started' | 'In Progress' | 'Completed';
  percentageCompleted: number;
  hoursSpent: number;
}
```

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| topicId | number | Yes | Topic ID |
| topicName | string | Yes | Topic name |
| moduleNumber | number | Yes | Module number |
| currentStatus | string | Yes | Current status |
| currentPercentage | number | Yes | Current % |
| currentHoursSpent | number | Yes | Hours spent |
| estimatedHours | number | Yes | Estimated hours |
| onSubmit | Function | Yes | Async submit handler |
| isLoading | boolean | No | Loading state |

**Features:** Interactive slider, hours tracking, validation, success notifications

---

## 📄 Pages

### Dashboard Page (`/`)
**Features:**
- Quick stats (GPA, progress, at-risk subjects, upcoming exams)
- Exam timeline with 3 nearest exams
- Subject grid with cards
- Quick action buttons
- Study recommendations

**Data Needed:**
- `overallGpa`, `targetGpa`, `subjectsAtRisk`, `totalSubjects`, `upcomingExams`
- Array of `Subject` objects

---

### Subject Details Page (`/subjects`)
**Features:**
- Subject header with metadata
- Quick stats cards
- 3 tabs: Required Score | Syllabus Progress | CIE Breakdown
- CIE form modal
- Interactive components

**Data Needed:**
- Subject object with comprehensive details
- Topics array
- CIE scores history
- All related metrics

---

### Analytics Page (`/analytics`)
**Features:**
- Key metrics overview
- Performance comparison by subject
- Timeline heatmap
- Workload distribution
- Predictive scenarios
- Actionable insights

**Data Needed:**
- Analytics data for all subjects
- Timeline and distribution data
- Prediction models

---

## 🔌 Integration with Server Actions

### CIE Score Form
```tsx
import { addCieScore } from '@/app/actions/academics';

const handleCieSubmit = async (data) => {
  const result = await addCieScore(subjectId, data);
  // Handle result
};
```

### Syllabus Progress Form
```tsx
import { updateSyllabusProgress } from '@/app/actions/academics';

const handleProgressUpdate = async (data) => {
  const result = await updateSyllabusProgress(topicId, data);
  // Handle result
};
```

---

## 🎯 Component Usage Patterns

### In Dashboard
```tsx
import SubjectCard from '@/components/SubjectCard';
import ExamCountdownCard from '@/components/ExamCountdownCard';

// Render multiple cards in grid
subjects.map(subject => (
  <SubjectCard key={subject.id} {...subject} />
))
```

### In Subject Details
```tsx
import RequiredScoreCard from '@/components/RequiredScoreCard';
import SyllabusTrackerSection from '@/components/SyllabusTrackerSection';

// Use in tabs
{activeTab === 0 && <RequiredScoreCard {...props} />}
{activeTab === 1 && <SyllabusTrackerSection {...props} />}
```

### In Forms
```tsx
import CieScoreForm from '@/components/CieScoreForm';

// In modal
{showModal && (
  <div className="modal">
    <CieScoreForm {...props} />
  </div>
)}
```

---

## 🎨 Styling & Theming

All components use **Tailwind CSS** with:
- Dark mode: `dark:` prefix
- Responsive: `md:`, `lg:` prefixes
- Colors: Semantic color names (blue, red, green, etc.)

To enable dark mode in parent:
```tsx
<div className="dark"> {/* Entire app in dark mode */}
  {/* Components automatically adapt */}
</div>
```

---

## 📱 Responsive Design

All components are fully responsive:
- **Mobile:** < 640px (single column)
- **Tablet:** 640-1024px (2 columns)
- **Desktop:** > 1024px (3+ columns)

Example responsive grid:
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Cards automatically adjust */}
</div>
```

---

## ⌨️ Accessibility

Components include:
- Semantic HTML (buttons, labels, headings)
- ARIA labels where needed
- Keyboard navigation support
- Focus indicators
- Color not sole indicator (text + icons)
- Dark mode support for contrast

---

## 🧪 Testing Components

```tsx
// Test ProgressBar
<ProgressBar current={50} target={100} percentage={50} />

// Test ExamCountdown
<ExamCountdownCard examDate={new Date()} subjectCode="CS201" />

// Test Form
<CieScoreForm subjectId={1} onSubmit={mockHandler} />
```

---

## 🚀 Performance Tips

1. **Use React.memo** for frequently rendered cards
2. **Lazy load tabs** to avoid rendering all content at once
3. **Paginate long lists** for better performance
4. **Cache calculations** in parent component state
5. **Minimize re-renders** with proper prop memoization

---

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Form not submitting | Check `onSubmit` handler and async validation |
| Tab content flickering | Use `key` prop or avoid state updates in render |
| Dark mode not working | Ensure `dark:` classes are used, check Tailwind config |
| Responsive layout breaks | Check media query prefixes (md:, lg:) |
| Component props error | Verify TypeScript interface matches usage |

---

*Last Updated: March 18, 2026*
*For Phase 3 Components*
