'use client';

import Link from 'next/link';
import ProgressBar from './ProgressBar';

interface SubjectCardProps {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  currentCiePercentage: number;
  requiredExamPercentage: number;
  targetGpa: number;
  priority: 'High' | 'Medium' | 'Low';
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  daysRemaining: number;
}

export default function SubjectCard({
  subjectId,
  subjectCode,
  subjectName,
  credits,
  currentCiePercentage,
  requiredExamPercentage,
  targetGpa,
  priority,
  riskLevel,
  daysRemaining,
}: SubjectCardProps) {
  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'High':
        return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200';
      case 'Medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200';
      default:
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'border-red-500 dark:border-red-400';
      case 'high':
        return 'border-orange-500 dark:border-orange-400';
      case 'medium':
        return 'border-yellow-500 dark:border-yellow-400';
      default:
        return 'border-green-500 dark:border-green-400';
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

  return (
    <Link href={`/subjects/${subjectId}`}>
      <div className={`border-2 ${getRiskColor(riskLevel)} rounded-lg p-5 bg-white dark:bg-gray-900 hover:shadow-lg transition-shadow cursor-pointer group`}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {subjectCode}
              </h3>
              <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded">
                {credits} credits
              </span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">
              {subjectName}
            </p>
          </div>
          <span className={`text-lg font-bold ${getRiskBadge(riskLevel)}`}>
            {getRiskBadge(riskLevel)}
          </span>
        </div>

        {/* Priority Badge */}
        <div className="mb-3">
          <span className={`inline-block px-2.5 py-1 rounded text-xs font-semibold ${getPriorityColor(priority)}`}>
            {priority} Priority
          </span>
        </div>

        {/* CIE Score Section */}
        <div className="mb-4">
          <ProgressBar
            current={currentCiePercentage}
            target={100}
            percentage={currentCiePercentage}
            label="CIE Score"
            size="sm"
          />
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-3 py-3 border-y border-gray-200 dark:border-gray-700 mb-3">
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Target GPA</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {targetGpa.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Required Exam</p>
            <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
              {requiredExamPercentage.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Days Remaining */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
            Exam in {daysRemaining > 0 ? daysRemaining : 'soon'}
          </span>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}
