/**
 * Validation Utilities for Data Integrity
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate CIE Score Input
 */
export function validateCieScoreInput(data: {
  subjectId?: unknown;
  studentId?: unknown;
  marksObtained?: unknown;
  totalMarks?: unknown;
  evaluationDate?: unknown;
}): ValidationResult {
  const errors: string[] = [];

  // Subject ID validation
  if (!data.subjectId || typeof data.subjectId !== "number" || data.subjectId <= 0) {
    errors.push("Subject ID must be a valid positive number");
  }

  // Student ID validation
  if (!data.studentId || typeof data.studentId !== "number" || data.studentId <= 0) {
    errors.push("Student ID must be a valid positive number");
  }

  // Marks obtained validation
  if (data.marksObtained === undefined || data.marksObtained === null) {
    errors.push("Marks obtained is required");
  } else if (typeof data.marksObtained !== "number" || data.marksObtained < 0) {
    errors.push("Marks obtained must be a non-negative number");
  }

  // Total marks validation
  if (data.totalMarks === undefined || data.totalMarks === null) {
    errors.push("Total marks is required");
  } else if (typeof data.totalMarks !== "number" || data.totalMarks <= 0) {
    errors.push("Total marks must be a positive number");
  }

  // Check if marks obtained exceeds total marks
  if (
    typeof data.marksObtained === "number" &&
    typeof data.totalMarks === "number" &&
    data.marksObtained > data.totalMarks
  ) {
    errors.push("Marks obtained cannot exceed total marks");
  }

  // Evaluation date validation
  if (!data.evaluationDate) {
    errors.push("Evaluation date is required");
  } else {
    const date = new Date(data.evaluationDate as string);
    if (isNaN(date.getTime())) {
      errors.push("Evaluation date must be a valid date");
    } else if (date > new Date()) {
      errors.push("Evaluation date cannot be in the future");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Exam Result Input
 */
export function validateExamResultInput(data: {
  subjectId?: unknown;
  studentId?: unknown;
  marksObtained?: unknown;
  marksOutOf?: unknown;
  examScheduleId?: unknown;
}): ValidationResult {
  const errors: string[] = [];

  // Subject ID validation
  if (!data.subjectId || typeof data.subjectId !== "number" || data.subjectId <= 0) {
    errors.push("Subject ID must be a valid positive number");
  }

  // Student ID validation
  if (!data.studentId || typeof data.studentId !== "number" || data.studentId <= 0) {
    errors.push("Student ID must be a valid positive number");
  }

  // Exam Schedule ID validation
  if (!data.examScheduleId || typeof data.examScheduleId !== "number" || data.examScheduleId <= 0) {
    errors.push("Exam Schedule ID must be a valid positive number");
  }

  // Marks obtained validation
  if (data.marksObtained === undefined || data.marksObtained === null) {
    errors.push("Marks obtained is required");
  } else if (typeof data.marksObtained !== "number" || data.marksObtained < 0) {
    errors.push("Marks obtained must be a non-negative number");
  }

  // Marks out of validation
  if (data.marksOutOf === undefined || data.marksOutOf === null) {
    errors.push("Marks out of is required");
  } else if (typeof data.marksOutOf !== "number" || data.marksOutOf <= 0) {
    errors.push("Marks out of must be a positive number");
  }

  // Check if marks obtained exceeds marks out of
  if (
    typeof data.marksObtained === "number" &&
    typeof data.marksOutOf === "number" &&
    data.marksObtained > data.marksOutOf
  ) {
    errors.push("Marks obtained cannot exceed marks out of");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Syllabus Progress Update Input
 */
export function validateSyllabusProgressInput(data: {
  id?: unknown;
  percentageCompleted?: unknown;
  hoursSpent?: unknown;
  status?: unknown;
}): ValidationResult {
  const errors: string[] = [];

  // ID validation
  if (!data.id || typeof data.id !== "number" || data.id <= 0) {
    errors.push("Syllabus tracker ID must be a valid positive number");
  }

  // Percentage completed validation
  if (data.percentageCompleted !== undefined && data.percentageCompleted !== null) {
    if (typeof data.percentageCompleted !== "number") {
      errors.push("Percentage completed must be a number");
    } else if (data.percentageCompleted < 0 || data.percentageCompleted > 100) {
      errors.push("Percentage completed must be between 0 and 100");
    }
  }

  // Hours spent validation
  if (data.hoursSpent !== undefined && data.hoursSpent !== null) {
    if (typeof data.hoursSpent !== "number") {
      errors.push("Hours spent must be a number");
    } else if (data.hoursSpent < 0) {
      errors.push("Hours spent cannot be negative");
    }
  }

  // Status validation
  const validStatuses = ["Not Started", "In Progress", "Completed"];
  if (data.status && !validStatuses.includes(data.status as string)) {
    errors.push(`Status must be one of: ${validStatuses.join(", ")}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Academic Target Input
 */
export function validateAcademicTargetInput(data: {
  studentId?: unknown;
  subjectId?: unknown;
  targetGpa?: unknown;
}): ValidationResult {
  const errors: string[] = [];

  // Student ID validation
  if (!data.studentId || typeof data.studentId !== "number" || data.studentId <= 0) {
    errors.push("Student ID must be a valid positive number");
  }

  // Subject ID validation
  if (!data.subjectId || typeof data.subjectId !== "number" || data.subjectId <= 0) {
    errors.push("Subject ID must be a valid positive number");
  }

  // Target GPA validation
  if (data.targetGpa === undefined || data.targetGpa === null) {
    errors.push("Target GPA is required");
  } else if (typeof data.targetGpa !== "number") {
    errors.push("Target GPA must be a number");
  } else if (data.targetGpa < 0 || data.targetGpa > 10) {
    errors.push("Target GPA must be between 0 and 10");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Target GPA is achievable with current CIE
 */
export function validateTargetGpaAchievable(
  targetGpa: number,
  currentCiePercentage: number
): ValidationResult {
  const errors: string[] = [];
  const CIE_WEIGHTAGE = 0.40;
  const minAchievableGpa = (currentCiePercentage / 100) * CIE_WEIGHTAGE * 10;

  // If CIE can only contribute 40% of final grade, the minimum achievable GPA is:
  // (CIE% * 0.40) / 10 when exam score is 0

  // Check if target is realistically achievable
  if (targetGpa < minAchievableGpa) {
    errors.push(
      `Target GPA ${targetGpa} is already achieved with current CIE (minimum: ${minAchievableGpa.toFixed(2)})`
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize Decimal Input
 * Ensures precision is maintained for database storage
 */
export function sanitizeDecimal(value: unknown, precision: number = 2): number {
  if (value === undefined || value === null) {
    return 0;
  }

  const num = typeof value === "string" ? parseFloat(value) : Number(value);

  if (isNaN(num)) {
    throw new Error("Invalid number provided");
  }

  // Round to specified precision
  return Math.round(num * Math.pow(10, precision)) / Math.pow(10, precision);
}

/**
 * Validate Email Format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate Subject Code Format
 */
export function validateSubjectCode(code: string): boolean {
  // Should be alphanumeric, 3-10 characters
  const codeRegex = /^[A-Z0-9]{3,10}$/;
  return codeRegex.test(code);
}
