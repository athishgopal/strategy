import { 
  pgTable, 
  serial, 
  varchar, 
  integer, 
  decimal, 
  pgEnum, 
  date, 
  timestamp,
  text,
  real,
  boolean
} from 'drizzle-orm/pg-core';
import { sql } from "drizzle-orm"; // Import sql for default values

// Define Enums
export const categoryEnum = pgEnum("category", ["Core", "Elective", "Lab"]);
export const statusEnum = pgEnum("status", ["Not Started", "In Progress", "Completed"]);
export const cieTypeEnum = pgEnum("cie_type", ["Assignment", "Quiz", "Practical", "Project"]);
export const examTypeEnum = pgEnum("exam_type", ["Midterm", "Final", "Supplementary"]);
export const priorityEnum = pgEnum("priority", ["Low", "Medium", "High"]);

// 1. Subject Master Table
export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  subjectCode: varchar('subject_code', { length: 10 }).notNull().unique(),
  subjectName: varchar('subject_name', { length: 100 }).notNull(),
  credits: integer('credits').notNull(),
  // Fix 1: Decimals in PG are often handled as strings to maintain precision; added .default() correctly
  targetGp: decimal('target_gp', { precision: 3, scale: 2 }).default("8.00"),
  // Fix 2: Enum columns in PG core are called as functions categoryEnum('column_name')
  category: categoryEnum('category').notNull()
});

// 2. Assessments Table
export const assessments = pgTable('assessments', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  assessmentName: varchar('assessment_name', { length: 50 }).notNull(),
  maxMarks: integer('max_marks').default(50),
  obtainedMarks: decimal('obtained_marks', { precision: 5, scale: 2 }),
  weightagePercent: integer('weightage_percent'),
});

// 3. Syllabus Progress Tracker (Enhanced)
export const syllabusTracker = pgTable('syllabus_tracker', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  moduleNumber: integer('module_number'),
  topicName: varchar('topic_name', { length: 255 }).notNull(),
  status: statusEnum('status').default('Not Started'),
  percentageCompleted: integer('percentage_completed').default(0), // 0-100
  lastRevisedDate: date('last_revised_date'),
  difficultyLevel: integer('difficulty_level'), // 1-5
  estimatedHoursNeeded: real('estimated_hours_needed'),
  hoursSpent: real('hours_spent').default(0),
  priority: priorityEnum('priority').default('Medium'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 4. Daily Study Log
export const studyLog = pgTable('study_log', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  // Fix 4: For Postgres 'date', use sql`CURRENT_DATE` or now() for proper default value handling
  studyDate: date('study_date').default(sql`CURRENT_DATE`),
  minutesSpent: integer('minutes_spent'),
  focusScore: integer('focus_score'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ========== PHASE 1: NEW TABLES ==========

// 5. Students Table
export const students = pgTable('students', {
  id: serial('id').primaryKey(),
  studentName: varchar('student_name', { length: 100 }).notNull(),
  studentId: varchar('student_id', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 100 }),
  enrollmentYear: integer('enrollment_year'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 6. Exam Schedule Table
export const examSchedule = pgTable('exam_schedule', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  examDate: date('exam_date').notNull(),
  totalMarks: integer('total_marks').default(100),
  weightageInGpa: decimal('weightage_in_gpa', { precision: 5, scale: 2 }).default("60.00"), // Default 60% for final exam
  examType: examTypeEnum('exam_type').default('Final'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 7. CIE (Continuous Internal Evaluation) Scores Table
export const cieScores = pgTable('cie_scores', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  cieType: cieTypeEnum('cie_type').notNull(), // Assignment, Quiz, Practical, Project
  marksObtained: decimal('marks_obtained', { precision: 5, scale: 2 }).notNull(),
  totalMarks: decimal('total_marks', { precision: 5, scale: 2 }).notNull(),
  evaluationDate: date('evaluation_date').notNull(),
  weightage: decimal('weightage', { precision: 5, scale: 2 }).notNull(), // Percentage of CIE
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 8. Exam Results Table
export const examResults = pgTable('exam_results', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  examScheduleId: integer('exam_schedule_id').references(() => examSchedule.id, { onDelete: 'set null' }),
  marksObtained: decimal('marks_obtained', { precision: 5, scale: 2 }).notNull(),
  marksOutOf: decimal('marks_out_of', { precision: 5, scale: 2 }).default('100'),
  percentageScore: decimal('percentage_score', { precision: 5, scale: 2 }),
  gradeObtained: varchar('grade_obtained', { length: 2 }), // A+, A, B+, B, C, F
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 9. Academic Target Table
export const academicTarget = pgTable('academic_target', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  targetGpa: decimal('target_gpa', { precision: 3, scale: 2 }).notNull(),
  minimumExamMarksRequired: decimal('minimum_exam_marks_required', { precision: 5, scale: 2 }),
  minimumPercentageRequired: decimal('minimum_percentage_required', { precision: 5, scale: 2 }),
  calculatedAt: timestamp('calculated_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ========== PHASE 4: STUDENT-CENTRIC SYSTEM ==========

// 10. Student Subjects Junction Table (Links students to their enrolled subjects)
export const studentSubjects = pgTable('student_subjects', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  subjectId: integer('subject_id').notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  enrollmentDate: timestamp('enrollment_date').defaultNow(),
  semesterYear: varchar('semester_year', { length: 20 }), // e.g., "3rd Semester", "Fall 2025"
  targetGpa: decimal('target_gpa', { precision: 3, scale: 2 }).default("8.00"),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});