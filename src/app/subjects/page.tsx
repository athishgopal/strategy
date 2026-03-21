'use client';

import { useState } from 'react';
import CieScoreForm from '@/components/CieScoreForm';
import RequiredScoreCard from '@/components/RequiredScoreCard';
import SyllabusTrackerSection from '@/components/SyllabusTrackerSection';
import ProgressBar from '@/components/ProgressBar';

// Mock data
const mockSubjectData = {
  id: 1,
  subjectCode: 'CS201',
  subjectName: 'Data Structures',
  credits: 4,
  targetGp: 8.5,
  currentCiePercentage: 85,
  cieContribution: 3.4,
  requiredExamPercentage: 88.33,
  requiredExamMarks: 88.33,
  examContribution: 5.3,
  isTargetAchievable: true,
  difficultyLevel: 'Medium' as const,
  daysRemaining: 22,
  examDate: new Date(2026, 3, 9),
  category: 'Core',
  topics: [
    {
      id: 1,
      moduleNumber: 1,
      topicName: 'Arrays and Linked Lists',
      status: 'Completed' as const,
      percentageCompleted: 100,
      difficultyLevel: 2,
      estimatedHoursNeeded: 8,
      hoursSpent: 9,
      priority: 'High' as const,
    },
    {
      id: 2,
      moduleNumber: 2,
      topicName: 'Stacks and Queues',
      status: 'Completed' as const,
      percentageCompleted: 100,
      difficultyLevel: 3,
      estimatedHoursNeeded: 10,
      hoursSpent: 10,
      priority: 'High' as const,
    },
    {
      id: 3,
      moduleNumber: 3,
      topicName: 'Trees',
      status: 'In Progress' as const,
      percentageCompleted: 60,
      difficultyLevel: 4,
      estimatedHoursNeeded: 12,
      hoursSpent: 7,
      priority: 'High' as const,
    },
    {
      id: 4,
      moduleNumber: 4,
      topicName: 'Graphs',
      status: 'Not Started' as const,
      percentageCompleted: 0,
      difficultyLevel: 5,
      estimatedHoursNeeded: 14,
      hoursSpent: 0,
      priority: 'High' as const,
    },
    {
      id: 5,
      moduleNumber: 5,
      topicName: 'Hash Tables',
      status: 'Not Started' as const,
      percentageCompleted: 0,
      difficultyLevel: 3,
      estimatedHoursNeeded: 6,
      hoursSpent: 0,
      priority: 'Medium' as const,
    },
  ],
  cieScores: [
    { id: 1, type: 'Assignment', marksObtained: 18, totalMarks: 20, date: '2026-02-15', percentage: 90 },
    { id: 2, type: 'Quiz', marksObtained: 16, totalMarks: 20, date: '2026-02-20', percentage: 80 },
    { id: 3, type: 'Practical', marksObtained: 19, totalMarks: 20, date: '2026-03-01', percentage: 95 },
    { id: 4, type: 'Assignment', marksObtained: 17, totalMarks: 20, date: '2026-03-10', percentage: 85 },
  ],
};

export default function SubjectDetailsPage() {
  const [subject] = useState(mockSubjectData);
  const [tabIndex, setTabIndex] = useState(0);
  const [showCieForm, setShowCieForm] = useState(false);

  const completedTopics = subject.topics.filter(t => t.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                📚 {subject.subjectCode}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
                {subject.subjectName}
              </p>
              <div className="flex gap-3 flex-wrap">
                <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium">
                  {subject.credits} Credits
                </span>
                <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm font-medium">
                  {subject.category} Course
                </span>
                <span className="inline-block bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">
                  {subject.daysRemaining} days left
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowCieForm(!showCieForm)}
              className="px-6 py-3 bg-blue-600 dark:bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-800 transition-colors"
            >
              ➕ Add CIE Score
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Current CIE</p>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-3">
              {subject.currentCiePercentage.toFixed(1)}%
            </p>
            <ProgressBar
              current={subject.currentCiePercentage}
              target={100}
              percentage={subject.currentCiePercentage}
              size="sm"
              showValue={false}
            />
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Target GPA</p>
            <p className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-3">
              {subject.targetGp.toFixed(2)}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              10 GPA = 100%
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Required Exam</p>
            <p className="text-4xl font-bold text-red-600 dark:text-red-400 mb-3">
              {subject.requiredExamPercentage.toFixed(1)}%
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              To reach target
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-200 dark:border-gray-800 mb-8">
          <button
            onClick={() => setTabIndex(0)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              tabIndex === 0
                ? 'text-blue-600 dark:text-blue-400 border-b-blue-600 dark:border-b-blue-400'
                : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            Required Score
          </button>
          <button
            onClick={() => setTabIndex(1)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              tabIndex === 1
                ? 'text-blue-600 dark:text-blue-400 border-b-blue-600 dark:border-b-blue-400'
                : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            Syllabus Progress
          </button>
          <button
            onClick={() => setTabIndex(2)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              tabIndex === 2
                ? 'text-blue-600 dark:text-blue-400 border-b-blue-600 dark:border-b-blue-400'
                : 'text-gray-600 dark:text-gray-400 border-b-transparent hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            CIE Breakdown
          </button>
        </div>

        {/* Tab Content */}
        {tabIndex === 0 && (
          <div className="space-y-6">
            <RequiredScoreCard
              currentCiePercentage={subject.currentCiePercentage}
              targetGpa={subject.targetGp}
              requiredExamPercentage={subject.requiredExamPercentage}
              requiredExamMarks={subject.requiredExamMarks}
              cieContribution={subject.cieContribution}
              examContribution={subject.examContribution}
              isTargetAchievable={subject.isTargetAchievable}
              difficultyLevel={subject.difficultyLevel}
            />
          </div>
        )}

        {tabIndex === 1 && (
          <div className="space-y-6">
            <SyllabusTrackerSection
              subjectCode={subject.subjectCode}
              topics={subject.topics}
              totalTopics={subject.topics.length}
              completedTopics={completedTopics}
              overallPercentage={(completedTopics / subject.topics.length) * 100}
              daysRemaining={subject.daysRemaining}
            />
          </div>
        )}

        {tabIndex === 2 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                CIE Assessment History
              </h3>

              <div className="space-y-4">
                {subject.cieScores.map((score) => (
                  <div
                    key={score.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {score.type}
                        </span>
                        <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded">
                          {score.date}
                        </span>
                      </div>
                      <div className="w-48 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full"
                          style={{ width: `${score.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {score.marksObtained}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        / {score.totalMarks} marks
                      </p>
                      <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">
                        {score.percentage}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Average CIE */}
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Average CIE Score
                </p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {(subject.cieScores.reduce((sum, s) => sum + s.percentage, 0) / subject.cieScores.length).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CIE Score Form Modal */}
        {showCieForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-900 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-900">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Add CIE Score
                </h3>
                <button
                  onClick={() => setShowCieForm(false)}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 text-2xl leading-none"
                >
                  ✕
                </button>
              </div>
              <div className="p-6">
                <CieScoreForm
                  subjectId={subject.id}
                  subjectCode={subject.subjectCode}
                  subjectName={subject.subjectName}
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
  );
}
