/**
 * Server Actions for Academic Planning
 * Phase 2 Implementation
 */

"use server";

import { db } from "@/configs/db.config";
import { cieScores, examResults, academicTarget, syllabusTracker, subjects } from "@/schemas";
import { eq, and } from "drizzle-orm";
import {
  calculateCiePercentage,
  calculateRequiredExamMarks,
  calculateRequiredExamPercentage,
  calculateSubjectGpa,
  calculateDaysRemaining,
  calculateRiskLevel,
} from "@/lib/calculations";
import {
  validateCieScoreInput,
  validateExamResultInput,
  validateSyllabusProgressInput,
  validateAcademicTargetInput,
  sanitizeDecimal,
} from "@/utils/validation";
import {
  getCieScores,
  calculateTotalCieMarks,
  getSubjectById,
  getStudentById,
  getExamSchedule,
  getSubjectStatistics,
  getSyllabusTrackerItem,
  getSyllabusTrackerForSubject,
  getAcademicTarget as getAcademicTargetFromDb,
  subjectExists,
  studentExists,
} from "@/lib/db-helpers";

/**
 * Server Action 1: Add or Update CIE Score
 */
export async function addCieScore(data: {
  subjectId: number;
  studentId: number;
  cieType: string;
  marksObtained: number | string;
  totalMarks: number | string;
  evaluationDate: string;
  weightage: number | string;
}) {
  try {
    // Validate input
    const validation = validateCieScoreInput({
      subjectId: data.subjectId,
      studentId: data.studentId,
      marksObtained: data.marksObtained,
      totalMarks: data.totalMarks,
      evaluationDate: data.evaluationDate,
    });

    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
      };
    }

    // Check if subject and student exist
    const [subjectExistsCheck, studentExistsCheck] = await Promise.all([
      subjectExists(data.subjectId),
      studentExists(data.studentId),
    ]);

    if (!subjectExistsCheck) {
      return {
        success: false,
        errors: ["Subject ID does not exist"],
      };
    }

    if (!studentExistsCheck) {
      return {
        success: false,
        errors: ["Student ID does not exist"],
      };
    }

    // Sanitize decimal inputs
    const marksObtained = sanitizeDecimal(data.marksObtained, 2);
    const totalMarks = sanitizeDecimal(data.totalMarks, 2);
    const weightage = sanitizeDecimal(data.weightage, 2);

    // Insert CIE score
    const evaluationDateObj = new Date(data.evaluationDate);
    const result = await db
      .insert(cieScores)
      .values({
        subjectId: data.subjectId,
        studentId: data.studentId,
        cieType: data.cieType as any,
        marksObtained: marksObtained.toString(),
        totalMarks: totalMarks.toString(),
        evaluationDate: evaluationDateObj as any,
        weightage: weightage.toString(),
        createdAt: new Date() as any,
        updatedAt: new Date() as any,
      })
      .returning();

    // Trigger academic target update
    const cieData = await calculateTotalCieMarks(data.subjectId, data.studentId);
    const subject = await getSubjectById(data.subjectId);

    if (subject && cieData) {
      const targetGpa = Number(subject.targetGp);
      const { requiredMarks, isPossible } = calculateRequiredExamMarks(
        targetGpa,
        cieData.percentage,
        100
      );

      // Update or create academic target
      const existingTarget = await getAcademicTargetFromDb(
        data.subjectId,
        data.studentId
      );

      if (existingTarget) {
        await db
          .update(academicTarget)
          .set({
            minimumExamMarksRequired: requiredMarks.toString(),
            minimumPercentageRequired: requiredMarks.toString(),
            updatedAt: new Date(),
          })
          .where(eq(academicTarget.id, existingTarget.id));
      } else {
        await db.insert(academicTarget).values({
          studentId: data.studentId,
          subjectId: data.subjectId,
          targetGpa: targetGpa.toString(),
          minimumExamMarksRequired: requiredMarks.toString(),
          minimumPercentageRequired: requiredMarks.toString(),
          calculatedAt: new Date() as any,
        } as any);
      }
    }

    return {
      success: true,
      message: "CIE score added successfully",
      data: result[0],
    };
  } catch (error) {
    console.error("Error adding CIE score:", error);
    return {
      success: false,
      errors: ["An error occurred while adding CIE score"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 2: Add or Update Exam Result
 */
export async function addExamResult(data: {
  subjectId: number;
  studentId: number;
  examScheduleId: number;
  marksObtained: number | string;
  marksOutOf: number | string;
}) {
  try {
    // Validate input
    const validation = validateExamResultInput({
      subjectId: data.subjectId,
      studentId: data.studentId,
      marksObtained: data.marksObtained,
      marksOutOf: data.marksOutOf,
      examScheduleId: data.examScheduleId,
    });

    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
      };
    }

    // Check existence
    const [subjectExistsCheck, studentExistsCheck] = await Promise.all([
      subjectExists(data.subjectId),
      studentExists(data.studentId),
    ]);

    if (!subjectExistsCheck || !studentExistsCheck) {
      return {
        success: false,
        errors: ["Subject or Student ID does not exist"],
      };
    }

    // Sanitize inputs
    const marksObtained = sanitizeDecimal(data.marksObtained, 2);
    const marksOutOf = sanitizeDecimal(data.marksOutOf, 2);

    // Calculate percentage and grade
    const percentage = (marksObtained / marksOutOf) * 100;
    const gradeMap: Record<number, string> = {
      90: "A+",
      80: "A",
      70: "B+",
      60: "B",
      50: "C",
      0: "F",
    };

    let grade = "F";
    for (const [threshold, gradeValue] of Object.entries(gradeMap)) {
      if (percentage >= Number(threshold)) {
        grade = gradeValue;
        break;
      }
    }

    // Insert exam result
    const result = await db
      .insert(examResults)
      .values({
        subjectId: data.subjectId,
        studentId: data.studentId,
        examScheduleId: data.examScheduleId,
        marksObtained: marksObtained.toString(),
        marksOutOf: marksOutOf.toString(),
        percentageScore: percentage.toString(),
        gradeObtained: grade,
        createdAt: new Date() as any,
        updatedAt: new Date() as any,
      } as any)
      .returning();

    return {
      success: true,
      message: "Exam result added successfully",
      data: result[0],
    };
  } catch (error) {
    console.error("Error adding exam result:", error);
    return {
      success: false,
      errors: ["An error occurred while adding exam result"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 3: Update Syllabus Progress
 */
export async function updateSyllabusProgress(data: {
  id: number;
  percentageCompleted?: number;
  hoursSpent?: number;
  status?: string;
}) {
  try {
    // Validate input
    const validation = validateSyllabusProgressInput(data);

    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
      };
    }

    // Verify the item exists
    const item = await getSyllabusTrackerItem(data.id);
    if (!item) {
      return {
        success: false,
        errors: ["Syllabus tracker item not found"],
      };
    }

    // Build update object
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (data.percentageCompleted !== undefined) {
      updateData.percentageCompleted = data.percentageCompleted;
    }

    if (data.hoursSpent !== undefined) {
      updateData.hoursSpent = data.hoursSpent;
    }

    if (data.status) {
      updateData.status = data.status;
    }

    // Update the record
    const result = await db
      .update(syllabusTracker)
      .set(updateData)
      .where(eq(syllabusTracker.id, data.id))
      .returning();

    return {
      success: true,
      message: "Syllabus progress updated successfully",
      data: result[0],
    };
  } catch (error) {
    console.error("Error updating syllabus progress:", error);
    return {
      success: false,
      errors: ["An error occurred while updating syllabus progress"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 4: Calculate and Update Academic Target
 */
export async function calculateAcademicTarget(
  subjectId: number,
  studentId: number,
  targetGpa?: number
) {
  try {
    // Check existence
    const [subjectExistsCheck, studentExistsCheck] = await Promise.all([
      subjectExists(subjectId),
      studentExists(studentId),
    ]);

    if (!subjectExistsCheck || !studentExistsCheck) {
      return {
        success: false,
        errors: ["Subject or Student ID does not exist"],
      };
    }

    // Get subject and CIE data
    const [subject, cieData] = await Promise.all([
      getSubjectById(subjectId),
      calculateTotalCieMarks(subjectId, studentId),
    ]);

    if (!subject) {
      return {
        success: false,
        errors: ["Subject not found"],
      };
    }

    // Determine target GPA
    const target = targetGpa || Number(subject.targetGp);

    // Calculate required marks
    const { requiredMarks, isPossible } = calculateRequiredExamMarks(
      target,
      cieData.percentage,
      100
    );

    // Get or create academic target
    const existingTarget = await getAcademicTargetFromDb(subjectId, studentId);

    let result;
    if (existingTarget) {
      result = await db
        .update(academicTarget)
        .set({
          targetGpa: target.toString(),
          minimumExamMarksRequired: requiredMarks.toString(),
          minimumPercentageRequired: requiredMarks.toString(),
          updatedAt: new Date() as any,
        } as any)
        .where(eq(academicTarget.id, existingTarget.id))
        .returning();
    } else {
      result = await db
        .insert(academicTarget)
        .values({
          studentId,
          subjectId,
          targetGpa: target.toString(),
          minimumExamMarksRequired: requiredMarks.toString(),
          minimumPercentageRequired: requiredMarks.toString(),
          calculatedAt: new Date() as any,
        } as any)
        .returning();
    }

    return {
      success: true,
      message: "Academic target calculated successfully",
      data: {
        ...result[0],
        targetGpa: target,
        currentCiePercentage: cieData.percentage,
        requiredExamMarks: requiredMarks,
        isPossible,
      },
    };
  } catch (error) {
    console.error("Error calculating academic target:", error);
    return {
      success: false,
      errors: ["An error occurred while calculating academic target"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 5: Fetch Subject Overview
 */
export async function fetchSubjectOverview(subjectId: number, studentId: number) {
  try {
    // Check existence
    const [subjectExistsCheck, studentExistsCheck] = await Promise.all([
      subjectExists(subjectId),
      studentExists(studentId),
    ]);

    if (!subjectExistsCheck || !studentExistsCheck) {
      return {
        success: false,
        errors: ["Subject or Student ID does not exist"],
      };
    }

    // Get statistics
    const stats = await getSubjectStatistics(subjectId, studentId);

    if (!stats) {
      return {
        success: false,
        errors: ["Could not fetch subject statistics"],
      };
    }

    // Get syllabus progress
    const syllabusItems = await getSyllabusTrackerForSubject(subjectId);
    const totalTopics = syllabusItems.length;
    const completedTopics = syllabusItems.filter((item) => item.status === "Completed").length;
    const completionPercentage = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

    // Get risk level
    const riskLevel = stats.daysRemaining ? calculateRiskLevel(stats.daysRemaining) : null;

    return {
      success: true,
      data: {
        subject: {
          id: stats.subjectId,
          code: stats.subjectCode,
          name: stats.subjectName,
          targetGpa: stats.targetGpa,
        },
        cieStatus: {
          percentage: stats.ciePercentage,
          total: 40, // CIE weightage percentage
        },
        examStatus: {
          percentage: stats.examPercentage,
          requiredPercentage: stats.requiredExamPercentage,
          isPossible: stats.isPossible,
          daysRemaining: stats.daysRemaining,
          riskLevel,
        },
        syllabusStatus: {
          totalTopics,
          completedTopics,
          completionPercentage,
          items: syllabusItems.slice(0, 5), // Return top 5 for list view
        },
      },
    };
  } catch (error) {
    console.error("Error fetching subject overview:", error);
    return {
      success: false,
      errors: ["An error occurred while fetching subject overview"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 6: Calculate Subject GPA
 */
export async function calculateSubjectGpaAction(
  subjectId: number,
  studentId: number
) {
  try {
    // Check existence
    const [subjectExistsCheck, studentExistsCheck] = await Promise.all([
      subjectExists(subjectId),
      studentExists(studentId),
    ]);

    if (!subjectExistsCheck || !studentExistsCheck) {
      return {
        success: false,
        errors: ["Subject or Student ID does not exist"],
      };
    }

    // Get CIE percentage
    const cieData = await calculateTotalCieMarks(subjectId, studentId);

    // Get exam percentage (default to 0 if not available)
    const examResult = await db
      .select()
      .from(examResults)
      .where(
        and(
          eq(examResults.subjectId, subjectId),
          eq(examResults.studentId, studentId)
        )
      );

    const examPercentage = examResult[0]
      ? Number(examResult[0].percentageScore || 0)
      : 0;

    // Calculate GPA
    const gpa = calculateSubjectGpa(cieData.percentage, examPercentage);
    const grade =
      gpa >= 9
        ? "A+"
        : gpa >= 8
          ? "A"
          : gpa >= 7
            ? "B+"
            : gpa >= 6
              ? "B"
              : gpa >= 5
                ? "C"
                : "F";

    return {
      success: true,
      data: {
        gpa: parseFloat(gpa.toFixed(2)),
        grade,
        ciePercentage: cieData.percentage,
        examPercentage,
        isExamTaken: examResult.length > 0,
      },
    };
  } catch (error) {
    console.error("Error calculating subject GPA:", error);
    return {
      success: false,
      errors: ["An error occurred while calculating subject GPA"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Server Action 7: Fetch All CIE Scores for Subject
 */
export async function fetchCieScoresAction(subjectId: number, studentId: number) {
  try {
    const scores = await getCieScores(subjectId, studentId);

    return {
      success: true,
      data: scores.map((score) => ({
        ...score,
        marksObtained: Number(score.marksObtained),
        totalMarks: Number(score.totalMarks),
        weightage: Number(score.weightage),
      })),
    };
  } catch (error) {
    console.error("Error fetching CIE scores:", error);
    return {
      success: false,
      errors: ["An error occurred while fetching CIE scores"],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
