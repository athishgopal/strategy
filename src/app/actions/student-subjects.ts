'use server';

import { db } from '@/configs/db.config';
import { studentSubjects, students, subjects } from '@/schemas/index';
import { eq, and } from 'drizzle-orm';

interface ActionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Get all subjects enrolled by a student
export async function getStudentSubjects(studentId: number): Promise<ActionResponse<any[]>> {
  try {
    const result = await db
      .select({
        id: studentSubjects.id,
        studentId: studentSubjects.studentId,
        subjectId: studentSubjects.subjectId,
        subjectCode: subjects.subjectCode,
        subjectName: subjects.subjectName,
        credits: subjects.credits,
        category: subjects.category,
        targetGp: subjects.targetGp,
        studentTargetGpa: studentSubjects.targetGpa,
        semesterYear: studentSubjects.semesterYear,
        enrollmentDate: studentSubjects.enrollmentDate,
      })
      .from(studentSubjects)
      .innerJoin(subjects, eq(studentSubjects.subjectId, subjects.id))
      .where(eq(studentSubjects.studentId, studentId));

    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching student subjects:', error);
    return { success: false, error: 'Failed to fetch student subjects' };
  }
}

// Get all available subjects (catalog)
export async function getAllAvailableSubjects(): Promise<ActionResponse<any[]>> {
  try {
    const result = await db.select().from(subjects);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching available subjects:', error);
    return { success: false, error: 'Failed to fetch available subjects' };
  }
}

// Add a subject to a student's enrollment
export async function addSubjectToStudent(
  studentId: number,
  subjectId: number,
  semesterYear?: string,
  targetGpa?: string
): Promise<ActionResponse<any>> {
  try {
    // Check if student and subject exist
    const studentExists = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId));

    if (!studentExists.length) {
      return { success: false, error: 'Student not found' };
    }

    const subjectExists = await db
      .select()
      .from(subjects)
      .where(eq(subjects.id, subjectId));

    if (!subjectExists.length) {
      return { success: false, error: 'Subject not found' };
    }

    // Check if already enrolled
    const alreadyEnrolled = await db
      .select()
      .from(studentSubjects)
      .where(
        and(
          eq(studentSubjects.studentId, studentId),
          eq(studentSubjects.subjectId, subjectId)
        )
      );

    if (alreadyEnrolled.length) {
      return { success: false, error: 'Student is already enrolled in this subject' };
    }

    // Add subject to student
    const result = await db
      .insert(studentSubjects)
      .values({
        studentId,
        subjectId,
        semesterYear: semesterYear || undefined,
        targetGpa: targetGpa || undefined,
      })
      .returning();

    return { success: true, data: result[0] };
  } catch (error) {
    console.error('Error adding subject to student:', error);
    return { success: false, error: 'Failed to add subject to student' };
  }
}

// Remove a subject from a student's enrollment
export async function removeSubjectFromStudent(
  studentId: number,
  subjectId: number
): Promise<ActionResponse<void>> {
  try {
    await db
      .delete(studentSubjects)
      .where(
        and(
          eq(studentSubjects.studentId, studentId),
          eq(studentSubjects.subjectId, subjectId)
        )
      );

    return { success: true };
  } catch (error) {
    console.error('Error removing subject from student:', error);
    return { success: false, error: 'Failed to remove subject from student' };
  }
}

// Get a single student subject record
export async function getStudentSubject(
  studentId: number,
  subjectId: number
): Promise<ActionResponse<any>> {
  try {
    const result = await db
      .select({
        id: studentSubjects.id,
        studentId: studentSubjects.studentId,
        subjectId: studentSubjects.subjectId,
        subjectCode: subjects.subjectCode,
        subjectName: subjects.subjectName,
        credits: subjects.credits,
        category: subjects.category,
        targetGp: subjects.targetGp,
        studentTargetGpa: studentSubjects.targetGpa,
        semesterYear: studentSubjects.semesterYear,
        enrollmentDate: studentSubjects.enrollmentDate,
      })
      .from(studentSubjects)
      .innerJoin(subjects, eq(studentSubjects.subjectId, subjects.id))
      .where(
        and(
          eq(studentSubjects.studentId, studentId),
          eq(studentSubjects.subjectId, subjectId)
        )
      );

    if (!result.length) {
      return { success: false, error: 'Subject not found for this student' };
    }

    return { success: true, data: result[0] };
  } catch (error) {
    console.error('Error fetching student subject:', error);
    return { success: false, error: 'Failed to fetch student subject' };
  }
}
