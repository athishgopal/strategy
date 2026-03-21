import { getAllSubjects } from '@/app/actions/subjects';
import { getSubjectStatistics } from '@/lib/db-helpers';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';
import SubjectsPageClient from '@/components/SubjectsPageClient';
import Link from 'next/link';

export default async function SubjectsPage() {
  try {
    // Fetch all subjects from database
    const subjectsResponse = await getAllSubjects();
    const subjects = subjectsResponse.success ? subjectsResponse.data : [];

    // Fetch statistics for each subject
    const subjectsWithStats = await Promise.all(
      subjects.map(async (subject) => {
        try {
          const stats = await getSubjectStatistics(subject.id, DEFAULT_STUDENT_ID);
          return {
            ...subject,
            stats: stats || {
              ciePercentage: 0,
              requiredExamPercentage: 0,
              targetGpa: subject.targetGp || 8,
              isPossible: false,
              daysRemaining: null,
            },
          };
        } catch {
          return {
            ...subject,
            stats: {
              ciePercentage: 0,
              requiredExamPercentage: 0,
              targetGpa: subject.targetGp || 8,
              isPossible: false,
              daysRemaining: null,
            },
          };
        }
      })
    );

    return <SubjectsPageClient subjects={subjectsWithStats} />;
  } catch (error) {
    console.error('Subjects page error:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading subjects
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

