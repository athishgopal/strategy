import { redirect } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/configs/db.config';
import { students } from '@/schemas/index';
import { eq } from 'drizzle-orm';
import { getStudentSubjects } from '@/app/actions/student-subjects';
import StudentDashboardClient from '@/components/StudentDashboardClient';

interface StudentDashboardPageProps {
  params: {
    studentId: string;
  };
}

export default async function StudentDashboardPage({
  params,
}: StudentDashboardPageProps) {
  // Parse studentId as number
  const studentIdNum = parseInt(params.studentId, 10);
  
  // Validate before try-catch to allow redirect to work
  if (isNaN(studentIdNum)) {
    redirect('/students');
  }

  try {
    // Fetch student data
    const studentData = await db
      .select()
      .from(students)
      .where(eq(students.id, studentIdNum));

    if (!studentData.length) {
      redirect('/students');
    }

    const student = studentData[0];

    // Fetch student's subjects
    const subjectsResponse = await getStudentSubjects(studentIdNum);
    const studentSubjects = subjectsResponse.success ? subjectsResponse.data || [] : [];

    return (
      <StudentDashboardClient
        student={student}
        enrolledSubjects={studentSubjects}
        studentIdNum={studentIdNum}
      />
    );
  } catch (error) {
    console.error('Error loading student dashboard:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading student dashboard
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
