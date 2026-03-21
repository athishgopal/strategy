'use client';

import { useState } from 'react';
import { useToast } from '@/lib/toast-context';
import { updateSyllabusProgress } from '@/app/actions/academics';

interface SyllabusProgressFormProps {
  topicId: number;
  topicName: string;
  moduleNumber: number;
  currentStatus: 'Not Started' | 'In Progress' | 'Completed';
  currentPercentage: number;
  currentHoursSpent: number;
  estimatedHours: number;
  onSuccess?: () => void;
  isLoading?: boolean;
}

export default function SyllabusProgressForm({
  topicId,
  topicName,
  moduleNumber,
  currentStatus,
  currentPercentage,
  currentHoursSpent,
  estimatedHours,
  onSuccess,
  isLoading: externalLoading = false,
}: SyllabusProgressFormProps) {
  const [status, setStatus] = useState<'Not Started' | 'In Progress' | 'Completed'>(currentStatus);
  const [percentage, setPercentage] = useState<string>(currentPercentage.toString());
  const [hoursSpent, setHoursSpent] = useState<string>(currentHoursSpent.toString());
  const [internalLoading, setInternalLoading] = useState(false);
  const { addToast } = useToast();

  const isLoading = externalLoading || internalLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInternalLoading(true);

    // Validation
    const pct = parseFloat(percentage);
    const hours = parseFloat(hoursSpent);

    if (isNaN(pct) || isNaN(hours)) {
      addToast('Please enter valid numbers', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    if (pct < 0 || pct > 100) {
      addToast('Percentage must be between 0 and 100', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    if (hours < 0) {
      addToast('Hours spent cannot be negative', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    if (hours > estimatedHours * 1.5) {
      addToast(`Hours spent exceeds estimated hours by more than 50%`, 'warning', 3000);
      setInternalLoading(false);
      return;
    }

    try {
      const result = await updateSyllabusProgress({
        id: topicId,
        status,
        percentageCompleted: pct,
        hoursSpent: hours,
      });

      if (result.success) {
        addToast('Topic progress updated successfully!', 'success', 4000);
        onSuccess?.();
      } else {
        addToast(result.error || 'Failed to update progress', 'error', 3000);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred';
      addToast(errorMsg, 'error', 3000);
      console.error('Syllabus progress update error:', err);
    } finally {
      setInternalLoading(false);
    }
  };

  const hoursRemaining = Math.max(0, estimatedHours - parseFloat(hoursSpent || '0'));
  const hoursUtilizationPercentage = (parseFloat(hoursSpent || '0') / estimatedHours) * 100;

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'Completed':
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200';
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-900">
      {/* Header */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
        Update Topic Progress
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Module {moduleNumber} - {topicName}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Status Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Study Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          >
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Percentage Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Percentage Completed
            </label>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {percentage}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={percentage}
            onChange={(e) => setPercentage(e.target.value)}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            disabled={isLoading}
          />
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-2">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Hours Input Group */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Study Time Tracking
          </label>

          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Hours Spent */}
            <div>
              <label className="text-xs text-gray-600 dark:text-gray-400 font-medium block mb-1">
                Hours Spent
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={hoursSpent}
                onChange={(e) => setHoursSpent(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={isLoading}
                required
              />
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                of {estimatedHours.toFixed(1)} hours
              </p>
            </div>

            {/* Hours Remaining */}
            <div>
              <label className="text-xs text-gray-600 dark:text-gray-400 font-medium block mb-1">
                Hours Remaining
              </label>
              <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100">
                <p className="text-lg font-semibold">
                  {hoursRemaining.toFixed(1)}
                </p>
              </div>
            </div>
          </div>

          {/* Hours Utilization Progress Bar */}
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-2">
              Hours Utilization: {hoursUtilizationPercentage.toFixed(1)}%
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(hoursUtilizationPercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Status Badge Preview */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded">
          <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-2">
            Current Status
          </p>
          <span className={`inline-block px-3 py-1.5 rounded text-sm font-semibold ${getStatusColor(status)}`}>
            {status}
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-blue-600 dark:bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isLoading && (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isLoading ? 'Updating Progress...' : 'Update Progress'}
        </button>
      </form>

      {/* Info */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded border border-blue-200 dark:border-blue-700">
        <p className="text-xs text-blue-700 dark:text-blue-200">
          💡 <strong>Tip:</strong> Keep tracking your study time to ensure you're on pace to complete the syllabus before your exam.
        </p>
      </div>
    </div>
  );
}
