import { getAllSubjects } from '@/app/actions/subjects';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';
import { getSubjectStatistics } from '@/lib/db-helpers';
import Link from 'next/link';
import CieScoreForm from '@/components/CieScoreForm';
import CieScoreFormWrapper from '@/components/CieScoreFormWrapper';
import { db } from '@/configs/db.config';
import { students } from '@/schemas/index';

export default async function CieManagementPage() {
  const subjectsResponse = await getAllSubjects();
  const subjects = subjectsResponse.success ? subjectsResponse.data : [];

  // Fetch first available student, or use DEFAULT_STUDENT_ID if no students exist
  const studentsData = await db.select().from(students).limit(1);
  const studentId = studentsData.length > 0 ? studentsData[0].id : DEFAULT_STUDENT_ID;
  const studentName = studentsData.length > 0 ? studentsData[0].studentName : 'Current User';

  // Fetch recent CIE scores for all subjects
  const subjectsWithStats = await Promise.all(
    subjects.map(async (subject) => {
      try {
        const stats = await getSubjectStatistics(subject.id, studentId);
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

  const sortedSubjects = subjectsWithStats.sort((a, b) => (b.stats.ciePercentage || 0) - (a.stats.ciePercentage || 0));

  // If no students exist, show message to create one
  if (studentsData.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  ➕ CIE Score Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Record and track your continuous internal evaluation scores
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

        {/* No Students Message */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              No students found. Please create a student first to add CIE scores.
            </p>
            <Link
              href="/students"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Go to Student Management
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                ➕ CIE Score Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Record and track your continuous internal evaluation scores for <span className="font-semibold">{studentName}</span>
              </p>
            </div>
            <Link
              href="/students"
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              ← Back to Students
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Column */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Add New Score
              </h2>
              <div className="space-y-4">
                {subjects.length > 0 ? (
                  subjects.map((subject) => (
                    <CieScoreFormWrapper key={subject.id} subject={subject} studentId={studentId} />
                  ))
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

          {/* Stats Column */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900 dark:to-indigo-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
                <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-3">
                  📊 CIE Scores Overview
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Total Subjects</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-300">{subjects.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Avg CIE Score</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-300">
                      {subjects.length > 0
                        ? (
                            subjectsWithStats.reduce((sum, s) => sum + (s.stats.ciePercentage || 0), 0) /
                            subjects.length
                          ).toFixed(1)
                        : '0'}
                      %
                    </p>
                  </div>
                </div>
              </div>

              {/* Subject CIE Scores List */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  📈 Subject Performance
                </h3>

                {sortedSubjects.length > 0 ? (
                  <div className="space-y-3">
                    {sortedSubjects.map((subject) => {
                      const ciePercentage = subject.stats.ciePercentage || 0;
                      const getRiskColor = () => {
                        if (ciePercentage === 0) return 'bg-gray-100 dark:bg-gray-800';
                        if (ciePercentage < 60) return 'bg-red-100 dark:bg-red-900';
                        if (ciePercentage < 75) return 'bg-yellow-100 dark:bg-yellow-900';
                        return 'bg-green-100 dark:bg-green-900';
                      };

                      const getRiskTextColor = () => {
                        if (ciePercentage === 0) return 'text-gray-800 dark:text-gray-200';
                        if (ciePercentage < 60) return 'text-red-800 dark:text-red-200';
                        if (ciePercentage < 75) return 'text-yellow-800 dark:text-yellow-200';
                        return 'text-green-800 dark:text-green-200';
                      };

                      return (
                        <div
                          key={subject.id}
                          className={`p-4 rounded-lg ${getRiskColor()} border border-gray-200 dark:border-gray-700`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className={`font-semibold ${getRiskTextColor()}`}>
                                {subject.subjectCode}
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {subject.credits} credits
                              </p>
                            </div>
                            <div className={`text-right font-bold text-lg ${getRiskTextColor()}`}>
                              {ciePercentage === 0 ? (
                                <span className="text-gray-500 dark:text-gray-400">No scores</span>
                              ) : (
                                `${ciePercentage.toFixed(1)}%`
                              )}
                            </div>
                          </div>
                          <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-2 transition-all ${
                                ciePercentage === 0
                                  ? 'bg-gray-400 dark:bg-gray-600'
                                  : ciePercentage < 60
                                    ? 'bg-red-500'
                                    : ciePercentage < 75
                                      ? 'bg-yellow-500'
                                      : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(ciePercentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400 py-8">
                    No subjects to display
                  </p>
                )}
              </div>

              {/* Info Banner */}
              <div className="bg-amber-50 dark:bg-amber-900 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>💡 Tip:</strong> Regular CIE score tracking helps predict your final grade and required exam performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
