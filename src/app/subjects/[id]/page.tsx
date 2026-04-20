import { fetchSubjectOverview } from '@/app/actions/academics';
import { getAllSubjects } from '@/app/actions/subjects';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';
import SubjectDetailsClient from '@/components/SubjectDetailsClient';

export async function generateStaticParams() {
  const response = await getAllSubjects();
  const subjects = response.success ? response.data : [];
  
  return subjects.map((subject) => ({
    id: subject.id.toString(),
  }));
}

export default async function SubjectDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const subjectId = parseInt(params.id, 10);

  // Validate subjectId before trying to use it
  if (isNaN(subjectId)) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Invalid subject ID
          </p>
          <a
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    );
  }

  try {
    // Fetch detailed subject information
    const overviewResponse = await fetchSubjectOverview(subjectId, DEFAULT_STUDENT_ID);
    
    if (!overviewResponse.success || !overviewResponse.data) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
              Subject not found
            </p>
            <a
              href="/"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to Dashboard
            </a>
          </div>
        </div>
      );
    }

    const subject = overviewResponse.data;

    return (
      <SubjectDetailsClient
        subject={subject}
        subjectId={subjectId}
        studentId={DEFAULT_STUDENT_ID}
      />
    );
  } catch (error) {
    console.error('Subject details fetch error:', error);
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Error loading subject details
          </p>
          <a
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    );
  }
}
