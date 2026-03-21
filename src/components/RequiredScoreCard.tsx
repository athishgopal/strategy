'use client';

import ProgressBar from './ProgressBar';

interface RequiredScoreCardProps {
  currentCiePercentage: number;
  targetGpa: number;
  requiredExamPercentage: number;
  requiredExamMarks?: number;
  cieContribution: number;
  examContribution: number;
  isTargetAchievable: boolean;
  difficultyLevel?: 'Easy' | 'Medium' | 'Hard';
}

export default function RequiredScoreCard({
  currentCiePercentage,
  targetGpa,
  requiredExamPercentage,
  requiredExamMarks,
  cieContribution,
  examContribution,
  isTargetAchievable,
  difficultyLevel = 'Medium',
}: RequiredScoreCardProps) {
  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'Easy':
        return 'text-green-600 dark:text-green-400';
      case 'Hard':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-yellow-600 dark:text-yellow-400';
    }
  };

  const getAchievabilityMessage = () => {
    if (isTargetAchievable) {
      return {
        icon: '✅',
        message: 'Target is achievable',
        color: 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700 text-green-700 dark:text-green-200',
      };
    }
    return {
      icon: '⚠️',
      message: 'Target may be difficult - requires nearly perfect exam score',
      color: 'bg-orange-50 dark:bg-orange-900 border-orange-200 dark:border-orange-700 text-orange-700 dark:text-orange-200',
    };
  };

  const achievability = getAchievabilityMessage();

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Required Exam Score
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            To achieve target GPA of {targetGpa.toFixed(2)}
          </p>
        </div>
        <div className={`text-center px-3 py-1 rounded ${getDifficultyColor(difficultyLevel)} bg-gray-100 dark:bg-gray-800`}>
          <p className="text-xs font-semibold">{difficultyLevel}</p>
        </div>
      </div>

      {/* Achievability Status */}
      <div className={`border rounded p-3 mb-6 ${achievability.color}`}>
        <p className="text-sm font-medium">
          {achievability.icon} {achievability.message}
        </p>
      </div>

      {/* Score Display */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900 rounded p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">
            Minimum Percentage
          </p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {requiredExamPercentage.toFixed(2)}%
          </p>
          {requiredExamMarks !== undefined && (
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              or {requiredExamMarks.toFixed(2)} / 100 marks
            </p>
          )}
        </div>

        <div className="bg-purple-50 dark:bg-purple-900 rounded p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">
            Current CIE Score
          </p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {currentCiePercentage.toFixed(2)}%
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
            {cieContribution.toFixed(2)} contribution
          </p>
        </div>
      </div>

      {/* Grade Contribution Breakdown */}
      <div className="mb-6 border-t border-gray-200 dark:border-gray-700 pt-6">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Final Grade Calculation
        </p>

        <div className="space-y-4">
          {/* CIE Contribution */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                CIE (40% weightage)
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {cieContribution.toFixed(2)} points
              </span>
            </div>
            <ProgressBar
              current={cieContribution}
              target={4}
              percentage={(cieContribution / 4) * 100}
              size="sm"
              showValue={false}
            />
          </div>

          {/* Exam Contribution */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Exam (60% weightage)
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {examContribution.toFixed(2)} points (needed)
              </span>
            </div>
            <ProgressBar
              current={examContribution}
              target={6}
              percentage={(examContribution / 6) * 100}
              size="sm"
              showValue={false}
            />
          </div>

          {/* Total */}
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Total Grade Points
              </span>
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {(cieContribution + examContribution).toFixed(2)} / 10
              </span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              (Equivalent to {targetGpa.toFixed(2)} GPA)
            </p>
          </div>
        </div>
      </div>

      {/* Study Recommendation */}
      <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded p-4">
        <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
          📚 Study Focus
        </p>
        <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
          <li>Focus on weak areas from current CIE performance</li>
          <li>Practice previous year papers to reach {requiredExamPercentage.toFixed(0)}%</li>
          {!isTargetAchievable && <li>Consider revising target GPA if not achievable</li>}
        </ul>
      </div>
    </div>
  );
}
