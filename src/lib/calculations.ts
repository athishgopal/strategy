/**
 * Calculation Engine for Academic Planning
 * Implements all formulas from the implementation plan
 */

// Constants
export const CIE_WEIGHTAGE = 0.40; // 40% for internal evaluation
export const EXAM_WEIGHTAGE = 0.60; // 60% for final exam

/**
 * Grade Ranges (Standard Indian System)
 */
export interface GradeRange {
  grade: string;
  minGpa: number;
  maxGpa: number;
  minPercentage: number;
  maxPercentage: number;
}

export const GRADE_MAPPING: GradeRange[] = [
  { grade: "A+", minGpa: 9.0, maxGpa: 10.0, minPercentage: 90, maxPercentage: 100 },
  { grade: "A", minGpa: 8.0, maxGpa: 8.9, minPercentage: 80, maxPercentage: 89 },
  { grade: "B+", minGpa: 7.0, maxGpa: 7.9, minPercentage: 70, maxPercentage: 79 },
  { grade: "B", minGpa: 6.0, maxGpa: 6.9, minPercentage: 60, maxPercentage: 69 },
  { grade: "C", minGpa: 5.0, maxGpa: 5.9, minPercentage: 50, maxPercentage: 59 },
  { grade: "F", minGpa: 0.0, maxGpa: 4.9, minPercentage: 0, maxPercentage: 49 },
];

/**
 * 1. Calculate CIE Percentage
 * Formula: (totalCieMarksObtained / totalCieMarksAvailable) * 100
 * @param marksObtained - Total marks obtained in all CIE components
 * @param totalMarks - Total CIE marks available
 * @returns CIE percentage (0-100)
 */
export function calculateCiePercentage(marksObtained: number, totalMarks: number): number {
  if (totalMarks === 0) return 0;
  const percentage = (marksObtained / totalMarks) * 100;
  return Math.min(percentage, 100); // Cap at 100%
}

/**
 * 2. Calculate Exam Percentage from Marks
 * @param marksObtained - Marks obtained in exam
 * @param totalMarks - Total exam marks (usually 100)
 * @returns Exam percentage (0-100)
 */
export function calculateExamPercentage(marksObtained: number, totalMarks: number): number {
  if (totalMarks === 0) return 0;
  const percentage = (marksObtained / totalMarks) * 100;
  return Math.min(percentage, 100); // Cap at 100%
}

/**
 * 3. Calculate Final Grade Percentage
 * Formula: (CIE Score × 0.40) + (Exam Score × 0.60)
 * @param ciePercentage - CIE score as percentage (0-100)
 * @param examPercentage - Exam score as percentage (0-100)
 * @returns Final grade percentage (0-100)
 */
export function calculateFinalGradePercentage(
  ciePercentage: number,
  examPercentage: number
): number {
  const finalGrade =
    ciePercentage * CIE_WEIGHTAGE + examPercentage * EXAM_WEIGHTAGE;
  return Math.min(finalGrade, 100); // Cap at 100%
}

/**
 * 4. Map Percentage to GPA (0-10 scale)
 * @param percentage - Percentage score (0-100)
 * @returns GPA (0-10)
 */
export function percentageToGpa(percentage: number): number {
  // Standard conversion: GPA = Percentage / 10
  return percentage / 10;
}

/**
 * 5. Map GPA to Grade Letter
 * @param gpa - GPA value (0-10)
 * @returns Grade letter (A+, A, B+, B, C, F)
 */
export function gpaToGrade(gpa: number): string {
  const gradeRange = GRADE_MAPPING.find((g) => gpa >= g.minGpa && gpa <= g.maxGpa);
  return gradeRange ? gradeRange.grade : "F";
}

/**
 * 6. Calculate Required Exam Percentage/Marks for Target GPA
 * Formula: requiredExamPercentage = (targetGpa - (ciePercentage/100 * 0.40)) / 0.60
 * @param targetGpa - Target GPA (0-10)
 * @param ciePercentage - Current CIE percentage (0-100)
 * @returns Required exam percentage, returns null if target already exceeded
 */
export function calculateRequiredExamPercentage(
  targetGpa: number,
  ciePercentage: number
): { requiredPercentage: number; isPossible: boolean } {
  const targetPercentage = targetGpa * 10; // Convert GPA to percentage
  const cieContribution = ciePercentage * CIE_WEIGHTAGE;
  const requiredExamPercentage = (targetPercentage - cieContribution) / EXAM_WEIGHTAGE;

  // Check if target is achievable
  const isPossible = requiredExamPercentage <= 100;

  return {
    requiredPercentage: Math.max(0, requiredExamPercentage), // Floor at 0%
    isPossible,
  };
}

/**
 * 7. Calculate Required Exam Marks for Target GPA
 * @param targetGpa - Target GPA (0-10)
 * @param ciePercentage - Current CIE percentage (0-100)
 * @param examTotalMarks - Total exam marks (usually 100)
 * @returns Required exam marks, returns null if target already exceeded
 */
export function calculateRequiredExamMarks(
  targetGpa: number,
  ciePercentage: number,
  examTotalMarks: number = 100
): { requiredMarks: number; isPossible: boolean } {
  const { requiredPercentage, isPossible } = calculateRequiredExamPercentage(
    targetGpa,
    ciePercentage
  );
  const requiredMarks = (requiredPercentage / 100) * examTotalMarks;

  return {
    requiredMarks: Math.max(0, requiredMarks),
    isPossible,
  };
}

/**
 * 8. Calculate Subject GPA
 * Formula: subjectGpa = (ciePercentage/100 * 0.40) + (examPercentage/100 * 0.60)
 * @param ciePercentage - CIE percentage (0-100)
 * @param examPercentage - Exam percentage (0-100)
 * @returns Subject GPA (0-10)
 */
export function calculateSubjectGpa(
  ciePercentage: number,
  examPercentage: number
): number {
  const finalPercentage = calculateFinalGradePercentage(ciePercentage, examPercentage);
  return percentageToGpa(finalPercentage);
}

/**
 * 9. Calculate Overall GPA
 * Formula: GPA = Σ(Grade × Credits) / Σ(Credits)
 * @param subjects - Array of {subjectGpa, credits}
 * @returns Overall GPA (0-10)
 */
export interface SubjectGpaData {
  subjectGpa: number;
  credits: number;
}

export function calculateOverallGpa(subjects: SubjectGpaData[]): number {
  if (subjects.length === 0) return 0;

  const totalPoints = subjects.reduce((sum, subject) => sum + subject.subjectGpa * subject.credits, 0);
  const totalCredits = subjects.reduce((sum, subject) => sum + subject.credits, 0);

  return totalCredits === 0 ? 0 : totalPoints / totalCredits;
}

/**
 * 10. Calculate Days Until Exam
 * @param examDate - Exam date (Date object or string in ISO format)
 * @param currentDate - Current date (defaults to today)
 * @returns Days remaining (negative if exam date has passed)
 */
export function calculateDaysRemaining(
  examDate: Date | string,
  currentDate: Date = new Date()
): number {
  const exam = typeof examDate === "string" ? new Date(examDate) : examDate;
  const current = new Date(currentDate);

  // Reset time to midnight for accurate day calculation
  exam.setHours(0, 0, 0, 0);
  current.setHours(0, 0, 0, 0);

  const diffMs = exam.getTime() - current.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 11. Calculate Required Daily Study Hours
 * @param totalTopicsRemaining - Number of topics yet to be covered
 * @param estimatedHoursPerTopic - Average hours needed per topic
 * @param daysRemaining - Days until exam
 * @returns Hours to study per day
 */
export function calculateRequiredDailyHours(
  totalTopicsRemaining: number,
  estimatedHoursPerTopic: number,
  daysRemaining: number
): number {
  if (daysRemaining <= 0) return 0;
  const totalHoursNeeded = totalTopicsRemaining * estimatedHoursPerTopic;
  return totalHoursNeeded / daysRemaining;
}

/**
 * 12. Calculate Risk Level for Exam
 * @param daysRemaining - Days until exam
 * @returns Risk level: "critical" (< 7 days), "high" (7-15 days), "medium" (15-30 days), "low" (> 30 days)
 */
export function calculateRiskLevel(daysRemaining: number): "critical" | "high" | "medium" | "low" {
  if (daysRemaining < 7) return "critical";
  if (daysRemaining < 15) return "high";
  if (daysRemaining < 30) return "medium";
  return "low";
}

/**
 * 13. Calculate Subject Priority Score
 * Higher score = higher priority
 * Formula: Considers exam gap, marks needed, days remaining, and syllabus completion
 * @param requiredExamPercentage - Percentage needed in exam
 * @param currentCiePercentage - Current CIE percentage
 * @param daysRemaining - Days until exam
 * @param syllabusCompletionPercentage - Percentage of syllabus completed
 * @returns Priority score (0-100)
 */
export function calculateSubjectPriorityScore(
  requiredExamPercentage: number,
  currentCiePercentage: number,
  daysRemaining: number,
  syllabusCompletionPercentage: number
): number {
  // Marks gap factor (weight: 40%)
  const marksGap = Math.max(0, 100 - currentCiePercentage - requiredExamPercentage);
  const gapScore = (marksGap / 100) * 40;

  // Time pressure factor (weight: 30%)
  const timePressure = daysRemaining < 15 ? 30 : (daysRemaining < 30 ? 20 : 10);

  // Syllabus completion factor (weight: 30%)
  const completionScore = (syllabusCompletionPercentage / 100) * 30;

  return Math.min(100, gapScore + timePressure + completionScore);
}

/**
 * 14. Calculate Priority Level
 * @param priorityScore - Priority score (0-100)
 * @returns Priority level: "High", "Medium", "Low"
 */
export function getPriorityLevel(priorityScore: number): "High" | "Medium" | "Low" {
  if (priorityScore >= 70) return "High";
  if (priorityScore >= 40) return "Medium";
  return "Low";
}
