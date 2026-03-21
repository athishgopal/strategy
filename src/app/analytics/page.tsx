import { getAllSubjects } from '@/app/actions/subjects';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';
import { getSubjectStatistics } from '@/lib/db-helpers';
import Link from 'next/link';

export default async function AnalyticsPage() {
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

  // Calculate analytics metrics
  const avgCieScore =
    subjectsWithStats.length > 0
      ? subjectsWithStats.reduce((sum, s) => sum + (s.stats.ciePercentage || 0), 0) / subjectsWithStats.length
      : 0;

  const avgRequiredExam =
    subjectsWithStats.length > 0
      ? subjectsWithStats.reduce((sum, s) => sum + (s.stats.requiredExamPercentage || 0), 0) /
        subjectsWithStats.length
      : 0;

  const highPriorityCount = subjectsWithStats.filter((s) => {
    const daysRemaining = s.stats.daysRemaining || 45;
    return daysRemaining <= 22;
  }).length;

  const criticalRiskCount = subjectsWithStats.filter((s) => {
    const daysRemaining = s.stats.daysRemaining || 45;
    const ciePercentage = s.stats.ciePercentage || 0;
    return daysRemaining <= 7 || (ciePercentage < 60 && daysRemaining <= 15);
  }).length;

  const totalCredits = subjectsWithStats.reduce((sum, s) => sum + s.credits, 0);

  // Sort subjects by days remaining (urgency)
  const urgentSubjects = [...subjectsWithStats]
    .filter((s) => (s.stats.daysRemaining || 45) > 0)
    .sort((a, b) => (a.stats.daysRemaining || 45) - (b.stats.daysRemaining || 45));

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200';
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-200';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200';
      default:
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200';
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'critical':
        return '🔴';
      case 'high':
        return '🟠';
      case 'medium':
        return '🟡';
      default:
        return '🟢';
    }
  };

  const calculateRiskLevel = (subject: any): 'critical' | 'high' | 'medium' | 'low' => {
    const daysRemaining = subject.stats.daysRemaining || 45;
    const ciePercentage = subject.stats.ciePercentage || 0;
    const requiredExam = subject.stats.requiredExamPercentage || 0;

    if (daysRemaining <= 7 || (ciePercentage < 60 && daysRemaining <= 15)) return 'critical';
    if (daysRemaining <= 15 || (ciePercentage < 70 && daysRemaining <= 22)) return 'high';
    if (daysRemaining <= 30 || requiredExam > 80) return 'medium';
    return 'low';
  };

  // Calculate predicted GPA scenarios
  const calculatePredictedGpa = (scenario: 'best' | 'minimum') => {
    if (subjectsWithStats.length === 0) return 0;

    const examScore = scenario === 'best' ? 95 : 70;

    let totalGradesPoints = 0;
    let totalCreditsSum = 0;

    subjectsWithStats.forEach((subject) => {
      const ciePercentage = subject.stats.ciePercentage || 0;
      const cieWeight = 0.2;
      const examWeight = 0.8;

      const weightedScore = ciePercentage * cieWeight + examScore * examWeight;
      const gpaPoint = (weightedScore / 100) * 10;

      totalGradesPoints += gpaPoint * subject.credits;
      totalCreditsSum += subject.credits;
    });

    return totalCreditsSum > 0 ? totalGradesPoints / totalCreditsSum : 0;
  };

  const bestCaseGpa = calculatePredictedGpa('best');
  const minimumCaseGpa = calculatePredictedGpa('minimum');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                📊 Analytics & Insights
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Deep dive into your academic performance and predictions
              </p>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
            >
              ← Back
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {subjectsWithStats.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No subjects found. Analytics will be available once you add subjects.
            </p>
            <Link
              href="/subjects"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Subjects
            </Link>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                📈 Key Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Avg CIE</p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{avgCieScore.toFixed(1)}%</p>
                </div>
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Avg Exam Req</p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{avgRequiredExam.toFixed(1)}%</p>
                </div>
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">High Priority</p>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">{highPriorityCount}</p>
                </div>
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Critical Risk</p>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{criticalRiskCount}</p>
                </div>
              </div>
            </section>

            {/* Performance */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">📊 Subject Performance</h2>
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <div className="space-y-6">
                  {subjectsWithStats.map((subject) => {
                    const riskLevel = calculateRiskLevel(subject);
                    const daysRemaining = subject.stats.daysRemaining || 45;

                    return (
                      <div key={subject.id} className="border-b border-gray-200 dark:border-gray-700 last:border-0 pb-6 last:pb-0">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">{subject.subjectCode}</h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                              {subject.credits} credits • {daysRemaining} days remaining
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getRiskColor(riskLevel)}`}>
                            {getRiskBadge(riskLevel)} {riskLevel.toUpperCase()}
                          </span>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">CIE Score</span>
                              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                {(subject.stats.ciePercentage || 0).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full"
                                style={{
                                  width: `${Math.min((subject.stats.ciePercentage || 0) / 100, 1) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Required Exam</span>
                              <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                                {(subject.stats.requiredExamPercentage || 0).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-purple-600 dark:bg-purple-400 h-2 rounded-full"
                                style={{
                                  width: `${Math.min((subject.stats.requiredExamPercentage || 0) / 100, 1) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Predictions */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🔮 Predictions</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 border border-green-200 dark:border-green-700 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-green-900 dark:text-green-100 mb-4">✅ Best Case (95% exams)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-green-800 rounded p-3">
                      <p className="text-xs text-green-700 dark:text-green-200">GPA</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-300">
                        {bestCaseGpa.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-white dark:bg-green-800 rounded p-3">
                      <p className="text-xs text-green-700 dark:text-green-200">Grade</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-300">
                        {bestCaseGpa >= 9.0 ? 'A+' : bestCaseGpa >= 8.0 ? 'A' : bestCaseGpa >= 7.0 ? 'B' : 'C'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900 dark:to-orange-900 border border-red-200 dark:border-red-700 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-red-900 dark:text-red-100 mb-4">⚠️ Minimum (70% exams)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-red-800 rounded p-3">
                      <p className="text-xs text-red-700 dark:text-red-200">GPA</p>
                      <p className="text-2xl font-bold text-red-600 dark:text-red-300">
                        {minimumCaseGpa.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-white dark:bg-red-800 rounded p-3">
                      <p className="text-xs text-red-700 dark:text-red-200">Grade</p>
                      <p className="text-2xl font-bold text-red-600 dark:text-red-300">
                        {minimumCaseGpa >= 9.0 ? 'A+' : minimumCaseGpa >= 8.0 ? 'A' : minimumCaseGpa >= 7.0 ? 'B' : 'C'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Insights */}
            <section>
              <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
                <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">💡 Actionable Insights</h3>
                <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                  {criticalRiskCount > 0 && (
                    <li>✅ {criticalRiskCount} subject(s) in critical risk - start intensive revision</li>
                  )}
                  {highPriorityCount > 0 && (
                    <li>✅ {highPriorityCount} high-priority subject(s) with exams ≤22 days</li>
                  )}
                  <li>✅ Total {totalCredits} credits across {subjectsWithStats.length} subjects</li>
                  <li>✅ Current CIE avg: {avgCieScore.toFixed(1)}% - review targets for realism</li>
                </ul>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
