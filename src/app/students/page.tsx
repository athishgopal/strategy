import Link from 'next/link';
import { getAllStudents } from '@/app/actions/students';
import StudentsPageClient from '@/components/StudentsPageClient';

export default async function StudentsPage() {
  try {
    const studentsResponse = await getAllStudents();
    const students = studentsResponse.success ? studentsResponse.data : [];

    return <StudentsPageClient students={students} />;
  } catch (error) {
    console.error('Students page error:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading students
          </p>
          <Link
            href="/"
            className="inline-block text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }
}
