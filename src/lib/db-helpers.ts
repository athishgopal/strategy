/**
 * Database Utilities and Query Helpers
 */

import { db } from "@/configs/db.config";
import {
  subjects,
  students,
  cieScores,
  examSchedule,
  examResults,
  academicTarget,
  syllabusTracker,
} from "@/schemas";
import { eq, and, sum, sql } from "drizzle-orm";
import { calculateCiePercentage, calculateRequiredExamMarks } from "./calculations";

/**
 * Fetch subject with all details
 */
export async function getSubjectById(subjectId: number) {
  const subject = await db.select().from(subjects).where(eq(subjects.id, subjectId));
  return subject[0] || null;
}

/**
 * Fetch student with details
 */
export async function getStudentById(studentId: number) {
  const student = await db.select().from(students).where(eq(students.id, studentId));
  return student[0] || null;
}

/**
 * Fetch all CIE scores for a subject and student
 */
export async function getCieScores(subjectId: number, studentId: number) {
  const scores = await db
    .select()
    .from(cieScores)
    .where(and(eq(cieScores.subjectId, subjectId), eq(cieScores.studentId, studentId)));

  return scores;
}

/**
 * Calculate total CIE marks for a subject and student
 */
export async function calculateTotalCieMarks(subjectId: number, studentId: number) {
  const result = await db
    .select({
      totalObtained: sum(cieScores.marksObtained),
      totalAvailable: sum(cieScores.totalMarks),
    })
    .from(cieScores)
    .where(and(eq(cieScores.subjectId, subjectId), eq(cieScores.studentId, studentId)));

  const data = result[0];
  if (!data || !data.totalObtained || !data.totalAvailable) {
    return { marksObtained: 0, totalMarks: 0, percentage: 0 };
  }

  const marksObtained = Number(data.totalObtained) || 0;
  const totalMarks = Number(data.totalAvailable) || 0;
  const percentage = calculateCiePercentage(marksObtained, totalMarks);

  return { marksObtained, totalMarks, percentage };
}

/**
 * Fetch exam schedule for a subject
 */
export async function getExamSchedule(subjectId: number) {
  const schedule = await db
    .select()
    .from(examSchedule)
    .where(eq(examSchedule.subjectId, subjectId));

  return schedule[0] || null;
}

/**
 * Fetch exam result for a student and subject
 */
export async function getExamResult(subjectId: number, studentId: number) {
  const result = await db
    .select()
    .from(examResults)
    .where(
      and(eq(examResults.subjectId, subjectId), eq(examResults.studentId, studentId))
    );

  return result[0] || null;
}

/**
 * Fetch academic target for a subject and student
 */
export async function getAcademicTarget(subjectId: number, studentId: number) {
  const target = await db
    .select()
    .from(academicTarget)
    .where(
      and(
        eq(academicTarget.subjectId, subjectId),
        eq(academicTarget.studentId, studentId)
      )
    );

  return target[0] || null;
}

/**
 * Fetch all subjects
 */
export async function getAllSubjects() {
  return await db.select().from(subjects);
}

/**
 * Fetch all students
 */
export async function getAllStudents() {
  return await db.select().from(students);
}

/**
 * Fetch syllabus tracker items for a subject
 */
export async function getSyllabusTrackerForSubject(subjectId: number) {
  const trackerItems = await db
    .select()
    .from(syllabusTracker)
    .where(eq(syllabusTracker.subjectId, subjectId));

  return trackerItems;
}

/**
 * Fetch single syllabus tracker item
 */
export async function getSyllabusTrackerItem(id: number) {
  const item = await db.select().from(syllabusTracker).where(eq(syllabusTracker.id, id));
  return item[0] || null;
}

/**
 * Check if subject ID exists
 */
export async function subjectExists(subjectId: number): Promise<boolean> {
  // Guard against NaN values
  if (isNaN(subjectId)) {
    return false;
  }

  const result = await db
    .select({ id: subjects.id })
    .from(subjects)
    .where(eq(subjects.id, subjectId));

  return result.length > 0;
}

/**
 * Check if student ID exists
 */
export async function studentExists(studentId: number): Promise<boolean> {
  // Guard against NaN values
  if (isNaN(studentId)) {
    return false;
  }

  const result = await db
    .select({ id: students.id })
    .from(students)
    .where(eq(students.id, studentId));

  return result.length > 0;
}

/**
 * Calculate subject statistics for a student
 */
export interface SubjectStatistics {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  ciePercentage: number;
  examPercentage: number | null;
  targetGpa: number;
  requiredExamPercentage: number;
  isPossible: boolean;
  daysRemaining: number | null;
}

export async function getSubjectStatistics(
  subjectId: number,
  studentId: number
): Promise<SubjectStatistics | null> {
  // Get subject info
  const subject = await getSubjectById(subjectId);
  if (!subject) return null;

  // Get CIE percentage
  const cieData = await calculateTotalCieMarks(subjectId, studentId);

  // Get exam result if available
  const examResult = await getExamResult(subjectId, studentId);
  const examPercentage = examResult
    ? Number((examResult.percentageScore || 0))
    : null;

  // Get exam schedule for days remaining
  const schedule = await getExamSchedule(subjectId);
  let daysRemaining = null;
  if (schedule) {
    const today = new Date();
    const examDate = new Date(schedule.examDate);
    const diffMs = examDate.getTime() - today.getTime();
    daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  // Get target GPA
  const target = await getAcademicTarget(subjectId, studentId);
  const targetGpa = target ? Number(target.targetGpa) : Number(subject.targetGp);

  // Calculate required exam percentage
  const { requiredMarks, isPossible } = calculateRequiredExamMarks(
    targetGpa,
    cieData.percentage,
    100
  );

  return {
    subjectId,
    subjectCode: subject.subjectCode,
    subjectName: subject.subjectName,
    ciePercentage: cieData.percentage,
    examPercentage,
    targetGpa,
    requiredExamPercentage: requiredMarks,
    isPossible,
    daysRemaining,
  };
}

/**
 * Calculate overall performance for a student
 */
export interface StudentPerformance {
  totalSubjects: number;
  subjectsWithExamResults: number;
  averageCiePercentage: number;
  averageExamPercentage: number;
}

export async function getStudentPerformance(studentId: number): Promise<StudentPerformance> {
  // Verify student exists
  const studentExists_check = await studentExists(studentId);
  if (!studentExists_check) {
    return {
      totalSubjects: 0,
      subjectsWithExamResults: 0,
      averageCiePercentage: 0,
      averageExamPercentage: 0,
    };
  }

  const allSubjects = await getAllSubjects();
  let totalCiePercentage = 0;
  let totalExamPercentage = 0;
  let examCount = 0;

  for (const subject of allSubjects) {
    const cieData = await calculateTotalCieMarks(subject.id, studentId);
    totalCiePercentage += cieData.percentage;

    const examResult = await getExamResult(subject.id, studentId);
    if (examResult && examResult.percentageScore) {
      totalExamPercentage += Number(examResult.percentageScore);
      examCount++;
    }
  }

  return {
    totalSubjects: allSubjects.length,
    subjectsWithExamResults: examCount,
    averageCiePercentage: allSubjects.length > 0 ? totalCiePercentage / allSubjects.length : 0,
    averageExamPercentage: examCount > 0 ? totalExamPercentage / examCount : 0,
  };
}
