'use client';

import { useState } from 'react';
import ProgressBar from './ProgressBar';

interface Topic {
  id: number;
  moduleNumber: number;
  topicName: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  percentageCompleted: number;
  difficultyLevel: number;
  estimatedHoursNeeded: number;
  hoursSpent: number;
  priority: 'Low' | 'Medium' | 'High';
}

interface SyllabusTrackerSectionProps {
  subjectCode: string;
  topics: Topic[];
  totalTopics: number;
  completedTopics: number;
  overallPercentage: number;
  daysRemaining: number;
  onUpdateTopic?: (topicId: number, status: string, hoursSpent: number) => void;
}

export default function SyllabusTrackerSection({
  subjectCode,
  topics,
  totalTopics,
  completedTopics,
  overallPercentage,
  daysRemaining,
  onUpdateTopic,
}: SyllabusTrackerSectionProps) {
  const [expandedTopics, setExpandedTopics] = useState<number[]>([]);
  const [editingTopic, setEditingTopic] = useState<number | null>(null);

  const toggleExpanded = (topicId: number) => {
    setExpandedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200';
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getDifficultyColor = (level: number) => {
    if (level <= 2) return 'text-green-600 dark:text-green-400';
    if (level <= 4) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getDifficultyLabel = (level: number) => {
    if (level <= 2) return 'Easy';
    if (level <= 4) return 'Medium';
    return 'Hard';
  };

  const requiredHoursPerDay = daysRemaining > 0
    ? (topics.reduce((sum, t) => sum + (t.estimatedHoursNeeded - t.hoursSpent), 0) / daysRemaining).toFixed(2)
    : '0';

  const totalHoursSpent = topics.reduce((sum, t) => sum + t.hoursSpent, 0);
  const totalEstimatedHours = topics.reduce((sum, t) => sum + t.estimatedHoursNeeded, 0);
  const hoursUtilizationPercentage = (totalHoursSpent / totalEstimatedHours) * 100;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
          Syllabus Progress Tracker
        </h3>

        {/* Overall Progress */}
        <div className="space-y-3 mb-6">
          <ProgressBar
            current={completedTopics}
            target={totalTopics}
            percentage={overallPercentage}
            label={`Topics Completed: ${completedTopics} / ${totalTopics}`}
            size="md"
          />

          {/* Hours Utilization */}
          <ProgressBar
            current={totalHoursSpent}
            target={totalEstimatedHours}
            percentage={hoursUtilizationPercentage}
            label={`Study Hours: ${totalHoursSpent.toFixed(1)} / ${totalEstimatedHours.toFixed(1)} hours`}
            size="md"
          />
        </div>

        {/* Pace Indicator */}
        <div className="grid grid-cols-2 gap-3 bg-gray-50 dark:bg-gray-800 p-4 rounded">
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Required Daily Pace</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {requiredHoursPerDay} hrs/day
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Days to Complete</p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {daysRemaining} days
            </p>
          </div>
        </div>
      </div>

      {/* Topics List */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Topic-wise Breakdown
        </h4>

        <div className="space-y-3">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
            >
              {/* Topic Header */}
              <button
                onClick={() => toggleExpanded(topic.id)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 text-left">
                  <div className="text-2xl font-bold text-gray-400 dark:text-gray-600 w-8">
                    M{topic.moduleNumber}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {topic.topicName}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      <span className={getStatusColor(topic.status) + ' px-2 py-0.5 rounded text-xs font-medium inline-block'}>
                        {topic.status}
                      </span>
                      <span className="ml-2 text-gray-600 dark:text-gray-400">
                        {topic.percentageCompleted}% • 
                        <span className={`ml-1 font-semibold ${getDifficultyColor(topic.difficultyLevel)}`}>
                          {getDifficultyLabel(topic.difficultyLevel)}
                        </span>
                      </span>
                    </p>
                  </div>
                </div>
                <span className={`transition-transform ${expandedTopics.includes(topic.id) ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {/* Topic Details (Expandable) */}
              {expandedTopics.includes(topic.id) && (
                <div className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-4 space-y-4">
                  {/* Progress Bar */}
                  <ProgressBar
                    current={topic.percentageCompleted}
                    target={100}
                    percentage={topic.percentageCompleted}
                    label="Topic Completion"
                    size="sm"
                  />

                  {/* Hours Tracking */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Hours Spent</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {topic.hoursSpent.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Estimated Hours</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {topic.estimatedHoursNeeded.toFixed(1)}
                      </p>
                    </div>
                  </div>

                  {/* Hours Utilization Progress */}
                  <ProgressBar
                    current={topic.hoursSpent}
                    target={topic.estimatedHoursNeeded}
                    percentage={(topic.hoursSpent / topic.estimatedHoursNeeded) * 100}
                    label="Study Time Utilization"
                    size="sm"
                  />

                  {/* Priority */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Priority</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      topic.priority === 'High'
                        ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200'
                        : topic.priority === 'Medium'
                        ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-200'
                        : 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200'
                    }`}>
                      {topic.priority}
                    </span>
                  </div>

                  {/* Quick Actions */}
                  {onUpdateTopic && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex gap-2">
                      {topic.status !== 'Completed' && (
                        <button
                          className="flex-1 text-xs font-medium px-3 py-2 rounded bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                          onClick={() => onUpdateTopic(topic.id, 'Completed', topic.hoursSpent)}
                        >
                          Mark Complete
                        </button>
                      )}
                      <button
                        className="flex-1 text-xs font-medium px-3 py-2 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                        onClick={() => setEditingTopic(topic.id)}
                      >
                        Update Hours
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
