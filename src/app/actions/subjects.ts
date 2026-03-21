'use server';

import { db } from '@/configs/db.config';
import { subjects } from '@/schemas';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createSubject(formData: {
  subjectCode: string;
  subjectName: string;
  credits: number;
  targetGp?: string;
  category: 'Core' | 'Elective' | 'Lab';
}) {
  try {
    // Validate required fields
    if (!formData.subjectCode || !formData.subjectName || !formData.credits || !formData.category) {
      return {
        success: false,
        error: 'All required fields must be filled in',
      };
    }

    // Validate credits is a positive number
    if (formData.credits <= 0) {
      return {
        success: false,
        error: 'Credits must be a positive number',
      };
    }

    // Validate target GP if provided
    if (formData.targetGp) {
      const gp = parseFloat(formData.targetGp);
      if (isNaN(gp) || gp < 0 || gp > 10) {
        return {
          success: false,
          error: 'Target GP must be between 0 and 10',
        };
      }
    }

    const result = await db.insert(subjects).values({
      subjectCode: formData.subjectCode.trim().toUpperCase(),
      subjectName: formData.subjectName.trim(),
      credits: formData.credits,
      targetGp: formData.targetGp || '8.00',
      category: formData.category,
    }).returning();

    // Revalidate the page to show the new subject
    revalidatePath('/subjects');

    return {
      success: true,
      data: result[0],
      message: 'Subject created successfully',
    };
  } catch (error: any) {
    console.error('Error creating subject:', error);
    
    // Handle unique constraint violation
    if (error.code === '23505') {
      return {
        success: false,
        error: 'Subject code already exists',
      };
    }

    return {
      success: false,
      error: error.message || 'Failed to create subject',
    };
  }
}

export async function getAllSubjects() {
  try {
    const allSubjects = await db.select().from(subjects);
    
    return {
      success: true,
      data: allSubjects,
      message: 'Subjects fetched successfully',
    };
  } catch (error: any) {
    console.error('Error fetching subjects:', error);
    
    return {
      success: false,
      data: [],
      error: error.message || 'Failed to fetch subjects',
    };
  }
}

export async function updateSubjectTarget(subjectId: number, targetGp: string) {
  try {
    // Validate target GPA
    const gpa = parseFloat(targetGp);
    if (isNaN(gpa) || gpa < 0 || gpa > 10) {
      return {
        success: false,
        error: 'Target GPA must be between 0 and 10',
      };
    }

    const result = await db
      .update(subjects)
      .set({ targetGp })
      .where(eq(subjects.id, subjectId))
      .returning();

    revalidatePath('/dashboard');
    revalidatePath('/subjects');
    revalidatePath('/analytics');
    revalidatePath(`/subjects/${subjectId}`);

    return {
      success: true,
      data: result[0],
      message: 'Target GPA updated successfully',
    };
  } catch (error: any) {
    console.error('Error updating subject target:', error);
    return {
      success: false,
      error: error.message || 'Failed to update target GPA',
    };
  }
}
