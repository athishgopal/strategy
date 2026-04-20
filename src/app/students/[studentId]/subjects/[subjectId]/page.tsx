import Link from 'next/link';
import { db } from '@/configs/db.config';
import { students } from '@/schemas/index';
import { eq } from 'drizzle-orm';
import { getStudentSubject } from '@/app/actions/student-subjects';
import StudentSubjectDetailsClient from '@/components/StudentSubjectDetailsClient';

interface SubjectDetailsPageProps {
  params: {
    studentId: string;
    subjectId: string;
  };
}

export default async function SubjectDetailsPage({ params }: SubjectDetailsPageProps) {
  try {
    const studentIdNum = parseInt(params.studentId, 10);
    const subjectIdNum = parseInt(params.subjectId, 10);

    if (isNaN(studentIdNum) || isNaN(subjectIdNum)) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">Invalid parameters</p>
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

    // Fetch subject details
    const subjectResponse = await getStudentSubject(studentIdNum, subjectIdNum);

    if (!subjectResponse.success) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
              Subject not found for this student
            </p>
            <Link
              href={`/students/${studentIdNum}/subjects`}
              className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Subjects
            </Link>
          </div>
        </div>
      );
    }

    const subject = subjectResponse.data;

    return (
      <StudentSubjectDetailsClient
        student={student}
        subject={subject}
        studentIdNum={studentIdNum}
        subjectIdNum={subjectIdNum}
      />
    );
  } catch (error) {
    console.error('Error loading subject details page:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading subject details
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
