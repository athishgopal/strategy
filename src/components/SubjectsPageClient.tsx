'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProgressBar from '@/components/ProgressBar';
import AddSubjectModal from '@/components/AddSubjectModal';

interface SubjectStats {
  ciePercentage: number;
  requiredExamPercentage: number;
  targetGpa: string | number;
  isPossible: boolean;
  daysRemaining: number | null;
}

interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  targetGp: string | null;
  category: 'Core' | 'Elective' | 'Lab';
  stats?: SubjectStats;
}

interface SubjectsPageClientProps {
  subjects: Subject[];
}

export default function SubjectsPageClient({ subjects }: SubjectsPageClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getRiskLevel = (ciePercentage: number, targetGpa: number) => {
    if (ciePercentage === 0) return 'low'; // No data yet
    if (ciePercentage < (targetGpa || 8) * 0.6) return 'critical';
    if (ciePercentage < (targetGpa || 8)) return 'high';
    if (ciePercentage < (targetGpa || 8) * 1.1) return 'medium';
    return 'low';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'border-l-4 border-red-500';
      case 'high':
        return 'border-l-4 border-orange-500';
      case 'medium':
        return 'border-l-4 border-yellow-500';
      default:
        return 'border-l-4 border-green-500';
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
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

  if (subjects.length === 0) {
    return (
      <>
        <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                📚 All Subjects
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                No subjects added yet. Start by adding your first subject.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                No subjects found in the system.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                >
                  ➕ Add Your First Subject
                </button>
                <Link
                  href="/"
                  className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  ← Back to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
        <AddSubjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header with Add Button */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                📚 All Subjects
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {subjects.length} subject{subjects.length !== 1 ? 's' : ''} in your academic plan
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center gap-2"
            >
              <span>➕</span> Add Subject
            </button>
          </div>

          {/* Subjects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((subject) => {
              const targetGpaNum = typeof subject.stats?.targetGpa === 'string' 
                ? parseFloat(subject.stats.targetGpa) 
                : subject.stats?.targetGpa || 8;
              const riskLevel = getRiskLevel(subject.stats?.ciePercentage || 0, targetGpaNum);
              const targetGpNum = parseFloat(subject.targetGp || '8');

              return (
                <Link key={subject.id} href={`/subjects/${subject.id}`}>
                  <div className={`bg-white dark:bg-gray-900 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col ${getRiskColor(riskLevel)}`}>
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            {subject.subjectCode}
                          </h3>
                          <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded">
                            {subject.credits} credits
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {subject.subjectName}
                        </p>
                      </div>
                      <span className="text-2xl font-bold">
                        {getRiskBadge(riskLevel)}
                      </span>
                    </div>

                    {/* Category */}
                    <div className="mb-4">
                      <span className="inline-block px-2.5 py-1 rounded text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200">
                        {subject.category}
                      </span>
                    </div>

                    {/* CIE Progress */}
                    <div className="mb-4 flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          CIE Score
                        </p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          {(subject.stats?.ciePercentage || 0).toFixed(1)}%
                        </p>
                      </div>
                      <ProgressBar
                        current={subject.stats?.ciePercentage || 0}
                        target={100}
                        percentage={subject.stats?.ciePercentage || 0}
                        size="sm"
                        showValue={false}
                      />
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-gray-200 dark:border-gray-700">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Target GPA</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                          {targetGpNum.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Exam Needed</p>
                        <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                          {(subject.stats?.requiredExamPercentage || 0).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    {/* Days Remaining */}
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      {subject.stats?.daysRemaining !== null && subject.stats?.daysRemaining && subject.stats.daysRemaining > 0 ? (
                        <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                          📅 Exam in {subject.stats.daysRemaining} days
                        </p>
                      ) : subject.stats?.daysRemaining === 0 ? (
                        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                          🔴 Exam today!
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                          📋 No exam scheduled
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Info Banner */}
          <div className="mt-12 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-2">
              💡 About CIE Scores
            </h3>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              CIE (Continuous Internal Evaluation) scores of 0% indicate you haven't recorded any
              assessment scores yet. Click on any subject to add your scores and see personalized
              recommendations for achieving your target GPA.
            </p>
          </div>
        </div>
      </div>

      <AddSubjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
