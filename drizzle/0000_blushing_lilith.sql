CREATE TYPE "public"."category" AS ENUM('Core', 'Elective', 'Lab');--> statement-breakpoint
CREATE TYPE "public"."cie_type" AS ENUM('Assignment', 'Quiz', 'Practical', 'Project');--> statement-breakpoint
CREATE TYPE "public"."exam_type" AS ENUM('Midterm', 'Final', 'Supplementary');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('Low', 'Medium', 'High');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('Not Started', 'In Progress', 'Completed');--> statement-breakpoint
CREATE TABLE "academic_target" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_id" integer NOT NULL,
	"subject_id" integer NOT NULL,
	"target_gpa" numeric(3, 2) NOT NULL,
	"minimum_exam_marks_required" numeric(5, 2),
	"minimum_percentage_required" numeric(5, 2),
	"calculated_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "assessments" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer,
	"assessment_name" varchar(50) NOT NULL,
	"max_marks" integer DEFAULT 50,
	"obtained_marks" numeric(5, 2),
	"weightage_percent" integer
);
--> statement-breakpoint
CREATE TABLE "cie_scores" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"cie_type" "cie_type" NOT NULL,
	"marks_obtained" numeric(5, 2) NOT NULL,
	"total_marks" numeric(5, 2) NOT NULL,
	"evaluation_date" date NOT NULL,
	"weightage" numeric(5, 2) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "exam_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"exam_schedule_id" integer,
	"marks_obtained" numeric(5, 2) NOT NULL,
	"marks_out_of" numeric(5, 2) DEFAULT '100',
	"percentage_score" numeric(5, 2),
	"grade_obtained" varchar(2),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "exam_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer NOT NULL,
	"exam_date" date NOT NULL,
	"total_marks" integer DEFAULT 100,
	"weightage_in_gpa" numeric(5, 2) DEFAULT '60.00',
	"exam_type" "exam_type" DEFAULT 'Final',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "students" (
	"id" serial PRIMARY KEY NOT NULL,
	"student_name" varchar(100) NOT NULL,
	"student_id" varchar(50) NOT NULL,
	"email" varchar(100),
	"enrollment_year" integer,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "students_student_id_unique" UNIQUE("student_id")
);
--> statement-breakpoint
CREATE TABLE "study_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer,
	"study_date" date DEFAULT CURRENT_DATE,
	"minutes_spent" integer,
	"focus_score" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_code" varchar(10) NOT NULL,
	"subject_name" varchar(100) NOT NULL,
	"credits" integer NOT NULL,
	"target_gp" numeric(3, 2) DEFAULT '8.00',
	"category" "category" NOT NULL,
	CONSTRAINT "subjects_subject_code_unique" UNIQUE("subject_code")
);
--> statement-breakpoint
CREATE TABLE "syllabus_tracker" (
	"id" serial PRIMARY KEY NOT NULL,
	"subject_id" integer NOT NULL,
	"module_number" integer,
	"topic_name" varchar(255) NOT NULL,
	"status" "status" DEFAULT 'Not Started',
	"percentage_completed" integer DEFAULT 0,
	"last_revised_date" date,
	"difficulty_level" integer,
	"estimated_hours_needed" real,
	"hours_spent" real DEFAULT 0,
	"priority" "priority" DEFAULT 'Medium',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "academic_target" ADD CONSTRAINT "academic_target_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "academic_target" ADD CONSTRAINT "academic_target_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cie_scores" ADD CONSTRAINT "cie_scores_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cie_scores" ADD CONSTRAINT "cie_scores_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_exam_schedule_id_exam_schedule_id_fk" FOREIGN KEY ("exam_schedule_id") REFERENCES "public"."exam_schedule"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_schedule" ADD CONSTRAINT "exam_schedule_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_log" ADD CONSTRAINT "study_log_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "syllabus_tracker" ADD CONSTRAINT "syllabus_tracker_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;