'use server';

import { db } from '@/configs/db.config';
import { students } from '@/schemas';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createStudent(formData: {
  studentId: string;
  studentName: string;
  email?: string;
  enrollmentYear?: number;
}) {
  try {
    // Validate required fields
    if (!formData.studentId || !formData.studentName) {
      return {
        success: false,
        error: 'Student ID and Name are required',
      };
    }

    // Validate studentId format (alphanumeric)
    if (!/^[A-Za-z0-9_-]+$/.test(formData.studentId)) {
      return {
        success: false,
        error: 'Student ID can only contain letters, numbers, underscores, and hyphens',
      };
    }

    // Validate name length
    if (formData.studentName.trim().length < 2) {
      return {
        success: false,
        error: 'Student name must be at least 2 characters',
      };
    }

    // Validate enrollment year if provided
    if (formData.enrollmentYear) {
      const currentYear = new Date().getFullYear();
      if (formData.enrollmentYear < 2000 || formData.enrollmentYear > currentYear + 4) {
        return {
          success: false,
          error: 'Enrollment year must be between 2000 and ' + (currentYear + 4),
        };
      }
    }

    // Validate email format if provided
    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return {
          success: false,
          error: 'Please enter a valid email address',
        };
      }
    }

    const result = await db
      .insert(students)
      .values({
        studentId: formData.studentId.trim().toUpperCase(),
        studentName: formData.studentName.trim(),
        email: formData.email ? formData.email.trim() : null,
        enrollmentYear: formData.enrollmentYear || new Date().getFullYear(),
      })
      .returning();

    // Revalidate student-related pages
    revalidatePath('/students');
    revalidatePath('/dashboard');

    return {
      success: true,
      data: result[0],
      message: `Student "${formData.studentName}" added successfully`,
    };
  } catch (error: any) {
    console.error('Error creating student:', error);

    // Handle unique constraint violation on studentId
    if (error.code === '23505') {
      return {
        success: false,
        error: `Student ID "${formData.studentId}" already exists`,
      };
    }

    return {
      success: false,
      error: error.message || 'Failed to create student',
    };
  }
}

export async function getAllStudents() {
  try {
    const allStudents = await db.select().from(students);

    return {
      success: true,
      data: allStudents,
      message: 'Students fetched successfully',
    };
  } catch (error: any) {
    console.error('Error fetching students:', error);

    return {
      success: false,
      data: [],
      error: error.message || 'Failed to fetch students',
    };
  }
}

export async function getStudentById(studentId: number) {
  try {
    const student = await db.select().from(students).where(eq(students.id, studentId));

    if (!student || student.length === 0) {
      return {
        success: false,
        error: 'Student not found',
      };
    }

    return {
      success: true,
      data: student[0],
      message: 'Student fetched successfully',
    };
  } catch (error: any) {
    console.error('Error fetching student:', error);

    return {
      success: false,
      error: error.message || 'Failed to fetch student',
    };
  }
}

export async function updateStudent(
  studentId: number,
  formData: {
    studentName?: string;
    email?: string;
    enrollmentYear?: number;
  }
) {
  try {
    // Validate provided fields
    if (formData.studentName && formData.studentName.trim().length < 2) {
      return {
        success: false,
        error: 'Student name must be at least 2 characters',
      };
    }

    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return {
          success: false,
          error: 'Please enter a valid email address',
        };
      }
    }

    const updateData: any = {};
    if (formData.studentName) updateData.studentName = formData.studentName.trim();
    if (formData.email) updateData.email = formData.email.trim();
    if (formData.enrollmentYear) updateData.enrollmentYear = formData.enrollmentYear;

    const result = await db
      .update(students)
      .set(updateData)
      .where(eq(students.id, studentId))
      .returning();

    revalidatePath('/students');
    revalidatePath('/dashboard');

    return {
      success: true,
      data: result[0],
      message: 'Student updated successfully',
    };
  } catch (error: any) {
    console.error('Error updating student:', error);

    return {
      success: false,
      error: error.message || 'Failed to update student',
    };
  }
}

export async function deleteStudent(studentId: number) {
  try {
    const result = await db
      .delete(students)
      .where(eq(students.id, studentId))
      .returning();

    if (result.length === 0) {
      return {
        success: false,
        error: 'Student not found',
      };
    }

    revalidatePath('/students');
    revalidatePath('/dashboard');

    return {
      success: true,
      message: 'Student deleted successfully',
    };
  } catch (error: any) {
    console.error('Error deleting student:', error);

    return {
      success: false,
      error: error.message || 'Failed to delete student',
    };
  }
}
