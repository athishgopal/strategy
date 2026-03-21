'use client';

import { useState } from 'react';
import ProgressBar from '@/components/ProgressBar';

interface SubjectAnalytics {
  subjectCode: string;
  cieScore: number;
  requiredExamScore: number;
  targetGpa: number;
  priority: 'High' | 'Medium' | 'Low';
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  daysRemaining: number;
  credits: number;
}

// Mock analytics data
const analyticsData: SubjectAnalytics[] = [
  {
    subjectCode: 'CS201',
    cieScore: 85,
    requiredExamScore: 88.33,
    targetGpa: 8.5,
    priority: 'High',
    riskLevel: 'high',
    daysRemaining: 22,
    credits: 4,
  },
  {
    subjectCode: 'CS202',
    cieScore: 92,
    requiredExamScore: 72.5,
    targetGpa: 8.0,
    priority: 'Low',
    riskLevel: 'low',
    daysRemaining: 28,
    credits: 4,
  },
  {
    subjectCode: 'CS203',
    cieScore: 75,
    requiredExamScore: 90.5,
    targetGpa: 8.0,
    priority: 'High',
    riskLevel: 'critical',
    daysRemaining: 15,
    credits: 3,
  },
  {
    subjectCode: 'CS204',
    cieScore: 89,
    requiredExamScore: 82.1,
    targetGpa: 8.5,
    priority: 'Medium',
    riskLevel: 'medium',
    daysRemaining: 32,
    credits: 4,
  },
];

export default function AnalyticsPage() {
  const [selectedMetric, setSelectedMetric] = useState<'cie' | 'exam' | 'gpa'>('cie');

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

  const maxCie = Math.max(...analyticsData.map(d => d.cieScore));
  const maxExam = Math.max(...analyticsData.map(d => d.requiredExamScore));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📊 Analytics & Insights
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Deep dive into your academic performance and predictions
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Key Metrics Overview */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            📈 Key Metrics
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Average CIE */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Average CIE Score
              </p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {(analyticsData.reduce((sum, d) => sum + d.cieScore, 0) / analyticsData.length).toFixed(1)}%
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Across all subjects
              </p>
            </div>

            {/* Average Required Exam */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Average Required Exam
              </p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {(analyticsData.reduce((sum, d) => sum + d.requiredExamScore, 0) / analyticsData.length).toFixed(1)}%
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                To reach targets
              </p>
            </div>

            {/* High Priority Count */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                High Priority Subjects
              </p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                {analyticsData.filter(d => d.priority === 'High').length}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Need immediate focus
              </p>
            </div>

            {/* Subjects at Risk */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Critical Risk Subjects
              </p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {analyticsData.filter(d => d.riskLevel === 'critical').length}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Exam in ≤15 days
              </p>
            </div>
          </div>
        </section>

        {/* Performance Comparison */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            📊 Performance by Subject
          </h2>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="space-y-6">
              {analyticsData.map((subject) => (
                <div key={subject.subjectCode} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 pb-6 last:pb-0">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {subject.subjectCode}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        {subject.credits} credits • {subject.daysRemaining} days remaining
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getRiskColor(subject.riskLevel)}`}>
                      {getRiskBadge(subject.riskLevel)} {subject.riskLevel.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* CIE Performance */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          CIE Score
                        </span>
                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          {subject.cieScore}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full"
                          style={{ width: `${(subject.cieScore / 100) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Required Exam Score */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Required Exam
                        </span>
                        <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                          {subject.requiredExamScore.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-purple-600 dark:bg-purple-400 h-2 rounded-full"
                          style={{ width: `${(subject.requiredExamScore / 100) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Gap Analysis */}
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        Exam Gap: <span className="font-bold">{(subject.requiredExamScore - subject.cieScore).toFixed(1)}%</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline Heatmap */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ⏰ Exam Timeline Heatmap
          </h2>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              <strong>Subjects arranged by urgency</strong> - Red subjects need immediate focus
            </p>

            <div className="space-y-3">
              {analyticsData
                .sort((a, b) => a.daysRemaining - b.daysRemaining)
                .map((subject) => {
                  const urgencyPercentage = ((30 - subject.daysRemaining) / 30) * 100;
                  const color = subject.riskLevel === 'critical' ? 'bg-red-500' : subject.riskLevel === 'high' ? 'bg-orange-500' : subject.riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-green-500';

                  return (
                    <div key={subject.subjectCode} className="flex items-center gap-4">
                      <div className="w-20">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {subject.subjectCode}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {subject.daysRemaining}d
                        </p>
                      </div>
                      <div className="flex-1">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                          <div
                            className={`h-4 rounded-full transition-all ${color}`}
                            style={{ width: `${urgencyPercentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-16 text-right">
                        <p className="text-xs font-bold text-gray-900 dark:text-white">
                          {subject.daysRemaining}d left
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-xs text-gray-600 dark:text-gray-400">≤7 days</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-xs text-gray-600 dark:text-gray-400">8-15 days</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-xs text-gray-600 dark:text-gray-400">16-30 days</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-xs text-gray-600 dark:text-gray-400">{'>'}30 days</span>
              </div>
            </div>
          </div>
        </section>

        {/* Workload Distribution */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ⚖️ Workload Distribution
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* By Credits */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-6">
                Workload by Credits
              </h3>

              <div className="space-y-4">
                {analyticsData.map((subject) => (
                  <div key={subject.subjectCode} className="flex items-center gap-4">
                    <div className="w-16">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {subject.subjectCode}
                      </p>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded h-6" style={{
                          width: `${(subject.credits / 4) * 100}%`
                        }} />
                      </div>
                    </div>
                    <div className="w-12 text-right">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        {subject.credits}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Credits: <span className="font-bold text-gray-900 dark:text-white">{analyticsData.reduce((sum, d) => sum + d.credits, 0)}</span>
                </p>
              </div>
            </div>

            {/* Priority Distribution */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-6">
                Priority Distribution
              </h3>

              <div className="space-y-4">
                {/* High Priority */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      High Priority
                    </span>
                    <span className="text-sm font-bold text-red-600 dark:text-red-400">
                      {analyticsData.filter(d => d.priority === 'High').length}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-red-600 dark:bg-red-400 h-2 rounded-full"
                      style={{ width: `${(analyticsData.filter(d => d.priority === 'High').length / analyticsData.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Medium Priority */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Medium Priority
                    </span>
                    <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                      {analyticsData.filter(d => d.priority === 'Medium').length}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-yellow-600 dark:bg-yellow-400 h-2 rounded-full"
                      style={{ width: `${(analyticsData.filter(d => d.priority === 'Medium').length / analyticsData.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Low Priority */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Low Priority
                    </span>
                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                      {analyticsData.filter(d => d.priority === 'Low').length}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-600 dark:bg-green-400 h-2 rounded-full"
                      style={{ width: `${(analyticsData.filter(d => d.priority === 'Low').length / analyticsData.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Predictions & Recommendations */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            🔮 Predictions & Recommendations
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Best Case Scenario */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 border border-green-200 dark:border-green-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-green-900 dark:text-green-100 mb-4">
                ✅ Best Case Scenario
              </h3>
              <p className="text-sm text-green-800 dark:text-green-200 mb-4">
                If you score 95% on all remaining exams:
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-green-800 rounded p-3">
                  <p className="text-xs text-green-700 dark:text-green-200">
                    Predicted GPA
                  </p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-300">
                    9.2
                  </p>
                </div>
                <div className="bg-white dark:bg-green-800 rounded p-3">
                  <p className="text-xs text-green-700 dark:text-green-200">
                    Grade
                  </p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-300">
                    A+
                  </p>
                </div>
              </div>
            </div>

            {/* Worst Case Scenario */}
            <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900 dark:to-orange-900 border border-red-200 dark:border-red-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-red-900 dark:text-red-100 mb-4">
                ⚠️ Minimum Passing Scenario
              </h3>
              <p className="text-sm text-red-800 dark:text-red-200 mb-4">
                If you score exactly required marks on all exams:
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-red-800 rounded p-3">
                  <p className="text-xs text-red-700 dark:text-red-200">
                    Predicted GPA
                  </p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-300">
                    8.3
                  </p>
                </div>
                <div className="bg-white dark:bg-red-800 rounded p-3">
                  <p className="text-xs text-red-700 dark:text-red-200">
                    Grade
                  </p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-300">
                    A
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Insights */}
          <div className="mt-6 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4">
              💡 Actionable Insights
            </h3>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>
                ✅ <span className="font-medium">Immediate Focus:</span> CS203 requires 90.5% exam score with only 15 days remaining - Start intensive revision immediately.
              </li>
              <li>
                ✅ <span className="font-medium">Study Strategy:</span> Allocate 60% of time to high-priority subjects, 30% to medium, 10% to low.
              </li>
              <li>
                ✅ <span className="font-medium">Time Management:</span> With 15 subjects-days total, aim for 2-3 hours daily focused study per subject.
              </li>
              <li>
                ✅ <span className="font-medium">Quick Wins:</span> CS202 is on track - focus on maintaining performance to free up time for critical subjects.
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
