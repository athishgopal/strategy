import Link from 'next/link';
import { db } from '@/configs/db.config';
import { students, subjects } from '@/schemas/index';
import { eq } from 'drizzle-orm';
import { getStudentSubjects, getAllAvailableSubjects } from '@/app/actions/student-subjects';
import AddSubjectToStudentClient from '@/components/AddSubjectToStudentClient';

interface AddSubjectPageProps {
  params: {
    studentId: string;
  };
}

export default async function AddSubjectPage({ params }: AddSubjectPageProps) {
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

    // Fetch available subjects and already enrolled subjects
    const [availableSubjectsResponse, enrolledSubjectsResponse] = await Promise.all([
      getAllAvailableSubjects(),
      getStudentSubjects(studentIdNum),
    ]);

    const availableSubjects = availableSubjectsResponse.success
      ? availableSubjectsResponse.data || []
      : [];
    const enrolledSubjectIds = (enrolledSubjectsResponse.success
      ? enrolledSubjectsResponse.data || []
      : []
    ).map((s: any) => s.subjectId);

    // Filter out already enrolled subjects
    const unenrolledSubjects = availableSubjects.filter(
      (subject: any) => !enrolledSubjectIds.includes(subject.id)
    );

    return (
      <AddSubjectToStudentClient
        student={student}
        availableSubjects={unenrolledSubjects}
        studentIdNum={studentIdNum}
        enrolledCount={enrolledSubjectIds.length}
      />
    );
  } catch (error) {
    console.error('Error loading add subject page:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading add subject page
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
