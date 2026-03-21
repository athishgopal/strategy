import { db } from '@/configs/db.config';
import {
  subjects,
  students,
  examSchedule,
  cieScores,
  examResults,
  academicTarget,
  syllabusTracker,
} from './index';

/**
 * Seed function to populate the database with sample data for Phase 1 testing
 * Usage: npx ts-node -O '{"module":"commonjs"}' src/schemas/seed.ts
 */
export async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // 1. Insert Sample Subjects
    const insertedSubjects = await db
      .insert(subjects)
      .values([
        {
          subjectCode: 'CS201',
          subjectName: 'Data Structures',
          credits: 4,
          targetGp: '8.50',
          category: 'Core',
        },
        {
          subjectCode: 'CS202',
          subjectName: 'Database Management',
          credits: 4,
          targetGp: '8.00',
          category: 'Core',
        },
        {
          subjectCode: 'CS203',
          subjectName: 'Web Development',
          credits: 3,
          targetGp: '8.00',
          category: 'Elective',
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedSubjects.length} subjects`);

    // 2. Insert Sample Students
    const insertedStudents = await db
      .insert(students)
      .values([
        {
          studentName: 'Priya Kumar',
          studentId: 'STU001',
          email: 'priya.kumar@university.edu',
          enrollmentYear: 2024,
        },
        {
          studentName: 'Arjun Singh',
          studentId: 'STU002',
          email: 'arjun.singh@university.edu',
          enrollmentYear: 2024,
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedStudents.length} students`);

    // 3. Insert Sample Exam Schedules
    const insertedExamSchedules = await db
      .insert(examSchedule)
      .values([
        {
          subjectId: insertedSubjects[0].id,
          examDate: '2026-04-20',
          totalMarks: 100,
          weightageInGpa: '60.00',
          examType: 'Final',
        },
        {
          subjectId: insertedSubjects[1].id,
          examDate: '2026-04-25',
          totalMarks: 100,
          weightageInGpa: '60.00',
          examType: 'Final',
        },
        {
          subjectId: insertedSubjects[2].id,
          examDate: '2026-05-02',
          totalMarks: 100,
          weightageInGpa: '60.00',
          examType: 'Final',
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedExamSchedules.length} exam schedules`);

    // 4. Insert Sample CIE Scores
    const insertedCieScores = await db
      .insert(cieScores)
      .values([
        // CS201 - Data Structures - Student 1
        {
          subjectId: insertedSubjects[0].id,
          studentId: insertedStudents[0].id,
          cieType: 'Assignment',
          marksObtained: '18.00',
          totalMarks: '20.00',
          evaluationDate: '2026-03-10',
          weightage: '15.00',
        },
        {
          subjectId: insertedSubjects[0].id,
          studentId: insertedStudents[0].id,
          cieType: 'Quiz',
          marksObtained: '8.00',
          totalMarks: '10.00',
          evaluationDate: '2026-03-15',
          weightage: '15.00',
        },
        {
          subjectId: insertedSubjects[0].id,
          studentId: insertedStudents[0].id,
          cieType: 'Project',
          marksObtained: '14.00',
          totalMarks: '15.00',
          evaluationDate: '2026-03-20',
          weightage: '10.00',
        },
        // CS202 - Database Management - Student 1
        {
          subjectId: insertedSubjects[1].id,
          studentId: insertedStudents[0].id,
          cieType: 'Assignment',
          marksObtained: '16.00',
          totalMarks: '20.00',
          evaluationDate: '2026-03-12',
          weightage: '15.00',
        },
        {
          subjectId: insertedSubjects[1].id,
          studentId: insertedStudents[0].id,
          cieType: 'Practical',
          marksObtained: '9.00',
          totalMarks: '10.00',
          evaluationDate: '2026-03-18',
          weightage: '15.00',
        },
        // CS203 - Web Development - Student 1
        {
          subjectId: insertedSubjects[2].id,
          studentId: insertedStudents[0].id,
          cieType: 'Project',
          marksObtained: '17.00',
          totalMarks: '20.00',
          evaluationDate: '2026-03-14',
          weightage: '20.00',
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedCieScores.length} CIE scores`);

    // 5. Insert Sample Syllabus Progress
    const insertedSyllabusProgress = await db
      .insert(syllabusTracker)
      .values([
        {
          subjectId: insertedSubjects[0].id,
          moduleNumber: 1,
          topicName: 'Arrays and Lists',
          status: 'Completed',
          percentageCompleted: 100,
          difficultyLevel: 2,
          estimatedHoursNeeded: 8,
          hoursSpent: 10,
          priority: 'Low',
        },
        {
          subjectId: insertedSubjects[0].id,
          moduleNumber: 2,
          topicName: 'Stacks and Queues',
          status: 'In Progress',
          percentageCompleted: 60,
          difficultyLevel: 3,
          estimatedHoursNeeded: 10,
          hoursSpent: 6,
          priority: 'Medium',
        },
        {
          subjectId: insertedSubjects[0].id,
          moduleNumber: 3,
          topicName: 'Trees and Graphs',
          status: 'Not Started',
          percentageCompleted: 0,
          difficultyLevel: 4,
          estimatedHoursNeeded: 15,
          hoursSpent: 0,
          priority: 'High',
        },
        {
          subjectId: insertedSubjects[1].id,
          moduleNumber: 1,
          topicName: 'Relational Model',
          status: 'Completed',
          percentageCompleted: 100,
          difficultyLevel: 2,
          estimatedHoursNeeded: 6,
          hoursSpent: 7,
          priority: 'Low',
        },
        {
          subjectId: insertedSubjects[1].id,
          moduleNumber: 2,
          topicName: 'SQL Queries',
          status: 'In Progress',
          percentageCompleted: 50,
          difficultyLevel: 3,
          estimatedHoursNeeded: 12,
          hoursSpent: 6,
          priority: 'High',
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedSyllabusProgress.length} syllabus progress records`);

    // 6. Insert Sample Academic Targets
    const insertedAcademicTargets = await db
      .insert(academicTarget)
      .values([
        {
          studentId: insertedStudents[0].id,
          subjectId: insertedSubjects[0].id,
          targetGpa: '8.50',
          minimumExamMarksRequired: '88.00',
          minimumPercentageRequired: '88.00',
        },
        {
          studentId: insertedStudents[0].id,
          subjectId: insertedSubjects[1].id,
          targetGpa: '8.00',
          minimumExamMarksRequired: '83.00',
          minimumPercentageRequired: '83.00',
        },
        {
          studentId: insertedStudents[0].id,
          subjectId: insertedSubjects[2].id,
          targetGpa: '8.00',
          minimumExamMarksRequired: '85.00',
          minimumPercentageRequired: '85.00',
        },
      ])
      .returning();
    console.log(`✓ Inserted ${insertedAcademicTargets.length} academic targets`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nSeeded data summary:');
    console.log(`- Subjects: ${insertedSubjects.length}`);
    console.log(`- Students: ${insertedStudents.length}`);
    console.log(`- Exam Schedules: ${insertedExamSchedules.length}`);
    console.log(`- CIE Scores: ${insertedCieScores.length}`);
    console.log(`- Syllabus Progress: ${insertedSyllabusProgress.length}`);
    console.log(`- Academic Targets: ${insertedAcademicTargets.length}`);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed function if this file is executed directly
seedDatabase();
