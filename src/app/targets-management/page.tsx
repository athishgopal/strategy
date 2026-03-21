import { getAllSubjects, updateSubjectTarget } from '@/app/actions/subjects';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';
import { getSubjectStatistics } from '@/lib/db-helpers';
import Link from 'next/link';
import TargetGpaForm from '@/components/TargetGpaForm';

export default async function TargetsManagementPage() {
  const subjectsResponse = await getAllSubjects();
  const subjects = subjectsResponse.success ? subjectsResponse.data : [];

  // Fetch statistics for all subjects
  const subjectsWithStats = await Promise.all(
    subjects.map(async (subject) => {
      try {
        const stats = await getSubjectStatistics(subject.id, DEFAULT_STUDENT_ID);
        return {
          ...subject,
          stats: stats || { ciePercentage: 0, requiredExamPercentage: 0, targetGpa: subject.targetGp || 8, isPossible: false, daysRemaining: null },
        };
      } catch {
        return {
          ...subject,
          stats: { ciePercentage: 0, requiredExamPercentage: 0, targetGpa: subject.targetGp || 8, isPossible: false, daysRemaining: null },
        };
      }
    })
  );

  const avgTargetGpa =
    subjects.length > 0
      ? (subjects.reduce((sum, s) => sum + (parseFloat(s.targetGp || '8') || 8), 0) / subjects.length).toFixed(2)
      : '0';

  const overallTargetGpa = avgTargetGpa;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                🎯 Target GPA Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Set and adjust your goal GPA for each subject
              </p>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Overall Target GPA
            </p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {overallTargetGpa}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Across {subjects.length} subjects
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Subjects with High Target
            </p>
            <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
              {subjects.filter((s) => parseFloat(s.targetGp || '8') >= 9.0).length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              GPA ≥ 9.0
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Achievable Targets
            </p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {subjectsWithStats.filter((s) => s.stats.isPossible).length}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Based on current CIE
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Info Section */}
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-3">
                📚 How Target GPA Works
              </h3>
              <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                <li>
                  <strong>Target GPA:</strong> Your desired GPA for each subject (0-10 scale)
                </li>
                <li>
                  <strong>Required Exam Score:</strong> The exam percentage needed to reach that target based on your current CIE
                </li>
                <li>
                  <strong>Achievable:</strong> Whether the target is still possible based on CIE contribution
                </li>
              </ul>
            </div>

            <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-green-900 dark:text-green-100 mb-3">
                💡 Smart Targets Strategy
              </h3>
              <ul className="space-y-2 text-sm text-green-800 dark:text-green-200">
                <li>
                  ✅ <strong>Conservative:</strong> Set target at 7.5 for manageable workload
                </li>
                <li>
                  ✅ <strong>Balanced:</strong> Set target at 8.0 for good academics
                </li>
                <li>
                  ✅ <strong>Ambitious:</strong> Set target at 9.0+ for excellence
                </li>
              </ul>
            </div>
          </div>

          {/* Subject Targets */}
          <div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                📊 Subject Targets
              </h3>

              {subjectsWithStats.length > 0 ? (
                <div className="space-y-4">
                  {subjectsWithStats.map((subject) => (
                    <div key={subject.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {subject.subjectCode}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {subject.subjectName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                            {parseFloat(subject.targetGp || '8').toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Target GPA</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                        <div className="bg-gray-100 dark:bg-gray-800 rounded p-2">
                          <p className="text-gray-600 dark:text-gray-400">Current CIE</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {(subject.stats.ciePercentage || 0).toFixed(1)}%
                          </p>
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-800 rounded p-2">
                          <p className="text-gray-600 dark:text-gray-400">Required Exam</p>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {(subject.stats.requiredExamPercentage || 0).toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      {subject.stats.isPossible ? (
                        <div className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
                          ✅ Target is achievable
                        </div>
                      ) : (
                        <div className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
                          ⚠️ Target may be challenging
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    No subjects found. Please add subjects first.
                  </p>
                  <Link
                    href="/subjects"
                    className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add Subjects
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Target Form - Below in a separate section */}
        {subjects.length > 0 && (
          <div className="mt-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              ✏️ Update Target GPA
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Select a subject and update its target GPA below:
            </p>
            <TargetGpaForm subjects={subjectsWithStats} />
          </div>
        )}
      </div>
    </div>
  );
}
