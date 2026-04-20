import Link from 'next/link';
import { db } from '@/configs/db.config';
import { students } from '@/schemas/index';
import { eq } from 'drizzle-orm';
import { getStudentSubjects } from '@/app/actions/student-subjects';
import StudentSubjectsClient from '@/components/StudentSubjectsClient';

interface StudentSubjectsPageProps {
  params: {
    studentId: string;
  };
}

export default async function StudentSubjectsPage({ params }: StudentSubjectsPageProps) {
  try {
    const studentIdNum = parseInt(params.studentId, 10);

    if (isNaN(studentIdNum)) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">Invalid student ID</p>
            <Link
              href="/students"
              className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Students
            </Link>
          </div>
        </div>
      );
    }

    // Fetch student data
    const studentData = await db
      .select()
      .from(students)
      .where(eq(students.id, studentIdNum));

    if (!studentData.length) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">Student not found</p>
            <Link
              href="/students"
              className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Students
            </Link>
          </div>
        </div>
      );
    }

    const student = studentData[0];

    // Fetch student's enrolled subjects
    const subjectsResponse = await getStudentSubjects(studentIdNum);
    const enrolledSubjects = subjectsResponse.success ? subjectsResponse.data || [] : [];

    return (
      <StudentSubjectsClient
        student={student}
        subjects={enrolledSubjects}
        studentIdNum={studentIdNum}
      />
    );
  } catch (error) {
    console.error('Error loading student subjects page:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading subjects page
          </p>
          <Link
            href="/students"
            className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Students
          </Link>
        </div>
      </div>
    );
  }
}
