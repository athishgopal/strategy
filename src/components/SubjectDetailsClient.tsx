'use client';

import Link from 'next/link';
import { useState } from 'react';
import RequiredScoreCard from '@/components/RequiredScoreCard';
import SyllabusTrackerSection from '@/components/SyllabusTrackerSection';
import CieScoreForm from '@/components/CieScoreForm';
import ProgressBar from '@/components/ProgressBar';
import ErrorBoundary from '@/components/ErrorBoundary';

interface SubjectOverview {
  subject: {
    id: number;
    code: string;
    name: string;
    targetGpa: number;
  };
  cieStatus: {
    percentage: number;
    total: number;
  };
  examStatus: {
    percentage: number | null;
    requiredPercentage: number;
    isPossible: boolean;
    daysRemaining: number | null;
    riskLevel: 'critical' | 'high' | 'medium' | 'low' | null;
  };
  syllabusStatus: {
    totalTopics: number;
    completedTopics: number;
    completionPercentage: number;
    items: any[];
  };
}

interface SubjectDetailsClientProps {
  subject: SubjectOverview;
  subjectId: number;
  studentId: number;
}

export default function SubjectDetailsClient({
  subject,
  subjectId,
  studentId,
}: SubjectDetailsClientProps) {
  const [showCieForm, setShowCieForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'required' | 'syllabus' | 'cie'>('required');

  const getRiskLevel = (riskLevel?: string | null) => {
    return riskLevel || 'low';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'border-red-500';
      case 'high':
        return 'border-orange-500';
      case 'medium':
        return 'border-yellow-500';
      default:
        return 'border-green-500';
    }
  };

  const riskLevel = getRiskLevel(subject.examStatus.riskLevel);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 dark:bg-black">
        {/* Header/Navigation */}
        <div className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div>
              <Link
                href="/"
                className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-2 inline-block"
              >
                ← Back to Dashboard
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {subject.subject.code}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {subject.subject.name}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCieForm(!showCieForm)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ➕ Add CIE Score
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
          {/* Quick Stats */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Current GPA */}
            <div className={`bg-white dark:bg-gray-900 border-2 ${getRiskColor(riskLevel)} rounded-lg p-5`}>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Target GPA
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {subject.subject.targetGpa.toFixed(2)}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                Risk Level: {riskLevel}
              </p>
            </div>

            {/* CIE Percentage */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                CIE Percentage
              </p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {subject.cieStatus.percentage.toFixed(1)}%
              </p>
              <div className="mt-3">
                <ProgressBar
                  percentage={subject.cieStatus.percentage}
                  current={subject.cieStatus.percentage}
                  target={100}
                  showValue={false}
                  size="sm"
                />
              </div>
            </div>

            {/* Exam Score Required */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Exam Score Needed
              </p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {subject.examStatus.requiredPercentage.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                {subject.examStatus.isPossible ? 'Achievable' : 'Not possible to achieve'}
              </p>
            </div>

            {/* Syllabus Progress */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                Syllabus Coverage
              </p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {subject.syllabusStatus.completionPercentage.toFixed(0)}%
              </p>
              <div className="mt-3">
                <ProgressBar
                  percentage={subject.syllabusStatus.completionPercentage}
                  current={subject.syllabusStatus.completedTopics}
                  target={subject.syllabusStatus.totalTopics}
                  showValue={false}
                  size="sm"
                />
              </div>
            </div>
          </section>

          {/* Tabs */}
          <section>
            <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setActiveTab('required')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'required'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                📊 Required Score
              </button>
              <button
                onClick={() => setActiveTab('syllabus')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'syllabus'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                📚 Syllabus Progress
              </button>
              <button
                onClick={() => setActiveTab('cie')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'cie'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                ✅ CIE Breakdown
              </button>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
              {activeTab === 'required' && (
                <RequiredScoreCard
                  currentCiePercentage={subject.cieStatus.percentage}
                  requiredExamPercentage={subject.examStatus.requiredPercentage}
                  targetGpa={subject.subject.targetGpa}
                  cieContribution={40}
                  examContribution={60}
                  isTargetAchievable={subject.examStatus.isPossible}
                  difficultyLevel={
                    subject.examStatus.requiredPercentage > 85
                      ? 'Hard'
                      : subject.examStatus.requiredPercentage > 70
                        ? 'Medium'
                        : 'Easy'
                  }
                />
              )}

              {activeTab === 'syllabus' && (
                <SyllabusTrackerSection
                  subjectCode={subject.subject.code}
                  topics={subject.syllabusStatus.items}
                  totalTopics={subject.syllabusStatus.totalTopics}
                  completedTopics={subject.syllabusStatus.completedTopics}
                  overallPercentage={subject.syllabusStatus.completionPercentage}
                  daysRemaining={subject.examStatus.daysRemaining || 0}
                />
              )}

              {activeTab === 'cie' && (
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    CIE Score Details
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Click "Add CIE Score" button to record new evaluation scores for this subject.
                  </p>
                  <button
                    onClick={() => setShowCieForm(!showCieForm)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    ➕ Add CIE Score
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* CIE Form Modal */}
          {showCieForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
                <div className="sticky top-0 flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Add CIE Score
                  </h2>
                  <button
                    onClick={() => setShowCieForm(false)}
                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 text-2xl leading-none"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-6">
                  <CieScoreForm
                    subjectId={subjectId}
                    subjectCode={subject.subject.code}
                    subjectName={subject.subject.name}
                    studentId={studentId}
                    onSuccess={() => {
                      setShowCieForm(false);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
}
