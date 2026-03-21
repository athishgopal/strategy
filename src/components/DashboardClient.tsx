'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SubjectCard from '@/components/SubjectCard';
import ExamCountdownCard from '@/components/ExamCountdownCard';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useToast } from '@/lib/toast-context';

interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  targetGp: number;
  calculatedGpa: number;
  category: string;
  currentCiePercentage?: number;
  requiredExamPercentage?: number;
  priority?: 'High' | 'Medium' | 'Low';
  riskLevel?: 'critical' | 'high' | 'medium' | 'low';
  daysRemaining?: number;
  examDate?: Date;
}

interface DashboardClientProps {
  subjects: Subject[];
  overallGpa: number;
  subjectsAtRisk: number;
}

export default function DashboardClient({
  subjects,
  overallGpa,
  subjectsAtRisk,
}: DashboardClientProps) {
  const [filterPriority, setFilterPriority] = useState<'all' | 'high'>('all');
  const [loaded, setLoaded] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    setLoaded(true);
  }, []);

  const targetGpa = 8.3;
  const filteredSubjects = filterPriority === 'all' 
    ? subjects 
    : subjects.filter(s => s.priority === 'High');

  const upcomingExams = subjects
    .filter(s => s.daysRemaining !== undefined && s.daysRemaining > 0)
    .sort((a, b) => (a.daysRemaining || 0) - (b.daysRemaining || 0))
    .slice(0, 3);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <div className="w-8 h-8 border-4 border-blue-300 dark:border-blue-700 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 dark:bg-black">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              📊 Strategist Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Your personalized academic planning assistant
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
          {/* Quick Stats */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Quick Overview
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Current GPA */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Current GPA
                  </h3>
                  <span className="text-2xl">📈</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {isNaN(overallGpa) ? '0.00' : overallGpa.toFixed(2)}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  Target: {targetGpa.toFixed(2)}
                </p>
              </div>

              {/* GPA Progress */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Progress to Target
                  </h3>
                  <span className="text-2xl">🎯</span>
                </div>
                <div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full"
                      style={{
                        width: `${Math.min((overallGpa / targetGpa) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    {isNaN(overallGpa) ? '0' : ((overallGpa / targetGpa) * 100).toFixed(1)}% of target
                  </p>
                </div>
              </div>

              {/* Subjects Status */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Subjects at Risk
                  </h3>
                  <span className="text-2xl">⚠️</span>
                </div>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {subjectsAtRisk}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  of {subjects.length} subjects
                </p>
              </div>

              {/* Upcoming Exams */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Upcoming Exams
                  </h3>
                  <span className="text-2xl">📅</span>
                </div>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {upcomingExams.length}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  next 45 days
                </p>
              </div>
            </div>
          </section>

          {/* Upcoming Exams Timeline */}
          {upcomingExams.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                ⏰ Exam Timeline
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {upcomingExams.map((subject) => (
                  subject.examDate && (
                    <ExamCountdownCard
                      key={subject.id}
                      examDate={subject.examDate}
                      subjectCode={subject.subjectCode}
                      subjectName={subject.subjectName}
                      examType="Final"
                    />
                  )
                ))}
              </div>
            </section>
          )}

          {/* Subjects Overview */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                📚 Subjects Overview
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterPriority('all')}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    filterPriority === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  All Subjects
                </button>
                <button
                  onClick={() => setFilterPriority('high')}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    filterPriority === 'high'
                      ? 'bg-red-600 text-white'
                      : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  High Priority
                </button>
              </div>
            </div>

            {filteredSubjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubjects.map((subject) => (
                  <SubjectCard
                    key={subject.id}
                    subjectId={subject.id}
                    subjectCode={subject.subjectCode}
                    subjectName={subject.subjectName}
                    credits={subject.credits}
                    currentCiePercentage={subject.currentCiePercentage || 0}
                    requiredExamPercentage={subject.requiredExamPercentage || 0}
                    targetGpa={subject.targetGp}
                    priority={subject.priority || 'Medium'}
                    riskLevel={subject.riskLevel || 'low'}
                    daysRemaining={subject.daysRemaining || 0}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">
                  No subjects found. Add subjects to get started.
                </p>
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              ⚡ Quick Actions
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/students"
                className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg hover:shadow-lg transition-shadow text-left hover:border-indigo-500 dark:hover:border-indigo-500"
              >
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  👥 Manage Students
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Add or view student records
                </p>
              </Link>

              <Link
                href="/cie-management"
                className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg hover:shadow-lg transition-shadow text-left hover:border-blue-500 dark:hover:border-blue-500"
              >
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  ➕ Add CIE Score
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Record your latest assignment or quiz score
                </p>
              </Link>

              <Link
                href="/analytics"
                className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg hover:shadow-lg transition-shadow text-left hover:border-purple-500 dark:hover:border-purple-500"
              >
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  📊 View Analytics
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Deep dive into your performance metrics
                </p>
              </Link>

              <Link
                href="/targets-management"
                className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg hover:shadow-lg transition-shadow text-left hover:border-green-500 dark:hover:border-green-500"
              >
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  🎯 Manage Targets
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Adjust your GPA goals per subject
                </p>
              </Link>
            </div>
          </section>

          {/* Study Recommendations */}
          <section className="mb-12">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-4">
                💡 Study Recommendations
              </h2>
              {subjects.length > 0 ? (
                <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                  {subjectsAtRisk > 0 && (
                    <li>
                      ✅ <span className="font-medium">Focus on at-risk subjects:</span> You have {subjectsAtRisk} subject(s) below target GPA. Prioritize these for exam prep.
                    </li>
                  )}
                  <li>
                    ✅ <span className="font-medium">Track your progress:</span> Click on any subject card to see detailed metrics and update your syllabus progress.
                  </li>
                  <li>
                    ✅ <span className="font-medium">Daily study plan:</span> Allocate study time based on exam dates and target scores.
                  </li>
                </ul>
              ) : (
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Add subjects to get personalized study recommendations.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </ErrorBoundary>
  );
}
