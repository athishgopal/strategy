/**
 * DEVELOPER GUIDE: Server Actions Integration
 * Phase 2 - How to use server actions in frontend components
 */

// ============= IMPORTS =============
// In your component, import the server actions like this:
import {
  addCieScore,
  addExamResult,
  updateSyllabusProgress,
  calculateAcademicTarget,
  fetchSubjectOverview,
  calculateSubjectGpaAction,
  fetchCieScoresAction,
} from "@/app/actions/academics";

// ============= USAGE EXAMPLES =============

/**
 * 1. ADDING A CIE SCORE
 * Call this when student submits an assignment/quiz score
 */
async function handleAddCieScore() {
  const result = await addCieScore({
    subjectId: 1,
    studentId: 1,
    cieType: "Assignment", // Must be one of: "Assignment", "Quiz", "Practical", "Project"
    marksObtained: 18,
    totalMarks: 20,
    evaluationDate: "2026-03-10",
    weightage: 15,
  });

  if (result.success) {
    // Show success toast
    console.log("CIE Score Added:", result.data);
    // Auto-refreshes academic target
  } else {
    // Show error toast with result.errors
    console.error("Errors:", result.errors);
  }
}

/**
 * 2. ADDING EXAM RESULT
 * Call this when student enters final exam marks
 */
async function handleAddExamResult() {
  const result = await addExamResult({
    subjectId: 1,
    studentId: 1,
    examScheduleId: 1,
    marksObtained: 85,
    marksOutOf: 100,
  });

  if (result.success) {
    // Percentage and grade calculated automatically
    // result.data includes: percentage_score, grade_obtained
    console.log("Result stored with grade:", result.data.gradeObtained);
  }
}

/**
 * 3. FETCHING SUBJECT OVERVIEW
 * Call this on subject details page load
 * Returns all metrics needed to display the page
 */
async function loadSubjectOverview(subjectId: number, studentId: number) {
  const result = await fetchSubjectOverview(subjectId, studentId);

  if (result.success) {
    const data = result.data;

    // Display subject info
    console.log(`Subject: ${data.subject.code} - ${data.subject.name}`);

    // Show CIE status
    console.log(`CIE Score: ${data.cieStatus.percentage}% (40% of grade)`);

    // Show exam status
    console.log(`Exam Status:`);
    console.log(`  - Required: ${data.examStatus.requiredPercentage}%`);
    console.log(`  - Days remaining: ${data.examStatus.daysRemaining}`);
    console.log(`  - Risk level: ${data.examStatus.riskLevel}`);

    // Show syllabus status
    console.log(`Syllabus: ${data.syllabusStatus.completionPercentage}% complete`);

    return data;
  } else {
    console.error("Failed to load overview:", result.errors);
  }
}

/**
 * 4. UPDATING SYLLABUS PROGRESS
 * Call this when student marks a topic as complete or updates hours spent
 */
async function handleUpdateProgress() {
  // Example 1: Mark topic as completed
  const result1 = await updateSyllabusProgress({
    id: 5, // Syllabus tracker item ID
    status: "Completed",
  });

  // Example 2: Update hours spent
  const result2 = await updateSyllabusProgress({
    id: 5,
    hoursSpent: 3.5,
  });

  // Example 3: Update completion percentage
  const result3 = await updateSyllabusProgress({
    id: 5,
    percentageCompleted: 100,
  });

  // All three can be done in one call:
  const resultAll = await updateSyllabusProgress({
    id: 5,
    percentageCompleted: 100,
    hoursSpent: 3.5,
    status: "Completed",
  });

  if (resultAll.success) {
    console.log("Progress updated");
  }
}

/**
 * 5. CALCULATING SUBJECT GPA
 * Call this after exam result is added, or on demand
 */
async function handleCalculateGpa() {
  const result = await calculateSubjectGpaAction(1, 1);

  if (result.success) {
    const { gpa, grade, ciePercentage, examPercentage } = result.data;
    console.log(`GPA: ${gpa} (Grade: ${grade})`);
    console.log(`CIE: ${ciePercentage}% | Exam: ${examPercentage}%`);

    // Update display
    // Example: <GpaDisplay gpa={gpa} grade={grade} />
  }
}

/**
 * 6. FETCHING CIE SCORES
 * Call this to show history of all CIE components
 */
async function handleFetchCieHistory() {
  const result = await fetchCieScoresAction(1, 1);

  if (result.success) {
    // result.data is array of CIE scores
    result.data.forEach((score) => {
      console.log(`${score.cieType}: ${score.marksObtained}/${score.totalMarks}`);
    });
  }
}

/**
 * 7. CALCULATING ACADEMIC TARGET
 * Call this when student sets a new target GPA
 */
async function handleCalculateTarget() {
  // Use subject's default target
  const result1 = await calculateAcademicTarget(1, 1);

  // Or specify a custom target
  const result2 = await calculateAcademicTarget(1, 1, 9.0);

  if (result2.success) {
    const data = result2.data;
    console.log(`Target GPA: ${data.targetGpa}`);
    console.log(`Current CIE: ${data.currentCiePercentage}%`);
    console.log(`Required Exam Marks: ${data.requiredExamMarks}%`);
    console.log(`Is Possible: ${data.isPossible}`);

    // If not possible, show message to student
    if (!data.isPossible) {
      console.log("Target already exceeded with current CIE!");
    }
  }
}

// ============= REACT COMPONENT EXAMPLES =============

/**
 * EXAMPLE COMPONENT: CIE Score Form
 */
export function CieScoreForm({ subjectId, studentId }: { subjectId: number; studentId: number }) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);

  async function onSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors([]);

    const result = await addCieScore({
      subjectId: subjectId,
      studentId: studentId,
      cieType: formData.get("cieType") as string,
      marksObtained: parseFloat(formData.get("marksObtained") as string),
      totalMarks: parseFloat(formData.get("totalMarks") as string),
      evaluationDate: formData.get("evaluationDate") as string,
      weightage: parseFloat(formData.get("weightage") as string),
    });

    setIsLoading(false);

    if (!result.success) {
      setErrors(result.errors);
    } else {
      // Success - refresh data or show toast
      alert("CIE score added successfully!");
    }
  }

  return (
    <form action={onSubmit} className="space-y-4">
      <select name="cieType" required>
        <option value="">Select Type</option>
        <option value="Assignment">Assignment</option>
        <option value="Quiz">Quiz</option>
        <option value="Practical">Practical</option>
        <option value="Project">Project</option>
      </select>

      <input
        name="marksObtained"
        type="number"
        placeholder="Marks Obtained"
        step="0.01"
        required
      />

      <input
        name="totalMarks"
        type="number"
        placeholder="Total Marks"
        step="0.01"
        required
      />

      <input name="evaluationDate" type="date" required />

      <input
        name="weightage"
        type="number"
        placeholder="Weightage %"
        step="0.01"
        required
      />

      <button type="submit" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add CIE Score"}
      </button>

      {errors.length > 0 && (
        <div className="text-red-600">
          {errors.map((error, i) => (
            <p key={i}>• {error}</p>
          ))}
        </div>
      )}
    </form>
  );
}

/**
 * EXAMPLE COMPONENT: Subject Overview Card
 */
export async function SubjectOverviewCard({
  subjectId,
  studentId,
}: {
  subjectId: number;
  studentId: number;
}) {
  const result = await fetchSubjectOverview(subjectId, studentId);

  if (!result.success) {
    return <div>Error loading subject details</div>;
  }

  const { subject, cieStatus, examStatus, syllabusStatus } = result.data;

  return (
    <div className="border rounded-lg p-6 space-y-4">
      <h2>
        {subject.code}: {subject.name}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {/* CIE Status */}
        <div>
          <h3 className="font-semibold">CIE Status</h3>
          <div className="mt-2">
            <div className="flex justify-between text-sm">
              <span>{cieStatus.percentage.toFixed(1)}%</span>
              <span>(40%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${Math.min(cieStatus.percentage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Exam Status */}
        <div>
          <h3 className="font-semibold">Exam Required</h3>
          <div className="mt-2">
            <div className="flex justify-between text-sm">
              <span>{examStatus.requiredPercentage.toFixed(1)}%</span>
              <span>{examStatus.daysRemaining} days</span>
            </div>
            <div className="mt-1 px-2">
              <span
                className={`text-xs px-2 py-1 rounded ${
                  examStatus.riskLevel === "critical"
                    ? "bg-red-100 text-red-700"
                    : examStatus.riskLevel === "high"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-green-100 text-green-700"
                }`}
              >
                {examStatus.riskLevel?.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Syllabus Progress */}
      <div>
        <h3 className="font-semibold">Syllabus Progress</h3>
        <div className="mt-2">
          <div className="flex justify-between text-sm">
            <span>
              {syllabusStatus.completedTopics}/{syllabusStatus.totalTopics} topics
            </span>
            <span>{syllabusStatus.completionPercentage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div
              className="bg-blue-500 h-2 rounded-full"
              style={{ width: `${syllabusStatus.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============= ERROR HANDLING PATTERNS =============

/**
 * Common error handling pattern
 */
async function safeServerAction(actionCall: Promise<any>) {
  try {
    const result = await actionCall;

    if (result.success) {
      return { ok: true, data: result.data };
    } else {
      // Server action returned validation errors
      return {
        ok: false,
        errors: result.errors,
        message: result.errors.join(", "),
      };
    }
  } catch (error) {
    // Network or unexpected error
    return {
      ok: false,
      errors: ["An unexpected error occurred"],
      message: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Usage in component
 */
async function handleFormSubmit() {
  const result = await safeServerAction(addCieScore({
    subjectId: 1,
    studentId: 1,
    cieType: "Assignment",
    marksObtained: 18,
    totalMarks: 20,
    evaluationDate: "2026-03-10",
    weightage: 15,
  }));

  if (result.ok) {
    // Show success
  } else {
    // Show errors
    console.error(result.errors);
  }
}

// ============= STATE MANAGEMENT SUGGESTION =============

/**
 * For managing subject data across components, consider using:
 * - React Query/TanStack Query for caching and refetching
 * - Zustand for simple state management
 * - React Context for shared state
 */

// Example with React Query:
import { useQuery } from "@tanstack/react-query";

function useSubjectOverview(subjectId: number, studentId: number) {
  return useQuery({
    queryKey: ["subjectOverview", subjectId, studentId],
    queryFn: () => fetchSubjectOverview(subjectId, studentId),
  });
}

// Usage in component:
function SubjectPage() {
  const { data, isLoading, error } = useSubjectOverview(1, 1);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <SubjectOverviewCard data={data?.data} />;
}

// ============= VALIDATION MESSAGES =============

/**
 * User-friendly error messages mapping
 */
const errorMessages: Record<string, string> = {
  "Subject ID must be a valid positive number": "Invalid subject selected",
  "Student ID must be a valid positive number": "Invalid student",
  "Marks obtained cannot exceed total marks": "Obtained marks cannot exceed total marks",
  "Evaluation date cannot be in the future": "Please select a date in the past",
  "Target GPA must be between 0 and 10": "GPA must be between 0 and 10",
  "Percentage completed must be between 0 and 100": "Completion percentage must be 0-100%",
};

function getUserFriendlyError(errors: string[]): string {
  return errors
    .map((error) => errorMessages[error] || error)
    .join("; ");
}

// ============= NEXT STEPS FOR PHASE 3 =============

/**
 * When building Phase 3 (Frontend Components), use this guide to:
 *
 * 1. Import and call server actions
 * 2. Handle loading states
 * 3. Display validation errors
 * 4. Refresh data after mutations
 * 5. Update UI with returned data
 *
 * Key patterns:
 * - Always check result.success before accessing result.data
 * - Handle result.errors array for display
 * - Use proper error UIfor validation feedback
 * - Implement optimistic updates where appropriate
 * - Cache expensive calculations (e.g., fetchSubjectOverview)
 */
