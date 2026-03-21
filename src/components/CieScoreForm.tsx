'use client';

import { useState } from 'react';
import { useToast } from '@/lib/toast-context';
import { addCieScore } from '@/app/actions/academics';
import { DEFAULT_STUDENT_ID } from '@/lib/constants';

interface CieScoreFormProps {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  onSuccess?: () => void;
  isLoading?: boolean;
}

export default function CieScoreForm({
  subjectId,
  subjectCode,
  subjectName,
  onSuccess,
  isLoading: externalLoading = false,
}: CieScoreFormProps) {
  const [marksObtained, setMarksObtained] = useState<string>('');
  const [totalMarks, setTotalMarks] = useState<string>('20');
  const [cieType, setCieType] = useState<'Assignment' | 'Quiz' | 'Practical' | 'Project'>('Assignment');
  const [internalLoading, setInternalLoading] = useState(false);
  const { addToast } = useToast();

  const isLoading = externalLoading || internalLoading;

  // Calculate percentage at top level so it's available to all parts of component
  const percentage = marksObtained && totalMarks
    ? ((parseFloat(marksObtained) / parseFloat(totalMarks)) * 100).toFixed(2)
    : '0';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInternalLoading(true);

    // Validation
    if (!marksObtained || !totalMarks) {
      addToast('Please fill in all fields', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    const obtained = parseFloat(marksObtained);
    const total = parseFloat(totalMarks);

    if (isNaN(obtained) || isNaN(total)) {
      addToast('Please enter valid numbers', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    if (obtained < 0 || total <= 0 || obtained > total) {
      addToast('Marks obtained cannot be negative or greater than total marks', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    if (total > 100) {
      addToast('Total marks should not exceed 100', 'error', 3000);
      setInternalLoading(false);
      return;
    }

    try {
      const result = await addCieScore({
        subjectId,
        studentId: DEFAULT_STUDENT_ID,
        marksObtained: obtained,
        totalMarks: total,
        cieType,
        evaluationDate: new Date().toISOString().split('T')[0],
        weightage: 1,
      });

      if (result.success) {
        addToast(`CIE score (${percentage}%) added successfully!`, 'success', 4000);
        setMarksObtained('');
        setTotalMarks('20');
        setCieType('Assignment');
        onSuccess?.();
      } else {
        // Show validation errors if they exist, otherwise show the error message
        const errorMsg = Array.isArray(result.errors) && result.errors.length > 0
          ? result.errors[0]
          : (result.error || 'Failed to add CIE score');
        addToast(errorMsg, 'error', 4000);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred';
      addToast(errorMsg, 'error', 4000);
      console.error('CIE Score submission error:', err);
    } finally {
      setInternalLoading(false);
    }
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-900">
      {/* Header */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
        Add CIE Score
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        {subjectCode} - {subjectName}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* CIE Type Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Evaluation Type
          </label>
          <select
            value={cieType}
            onChange={(e) => setCieType(e.target.value as any)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          >
            <option value="Assignment">Assignment</option>
            <option value="Quiz">Quiz</option>
            <option value="Practical">Practical</option>
            <option value="Project">Project</option>
          </select>
        </div>

        {/* Marks Input Group */}
        <div className="grid grid-cols-2 gap-4">
          {/* Marks Obtained */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Marks Obtained
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={marksObtained}
              onChange={(e) => setMarksObtained(e.target.value)}
              placeholder="e.g., 18"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
              required
            />
          </div>

          {/* Total Marks */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Total Marks
            </label>
            <input
              type="number"
              step="1"
              min="1"
              max="100"
              value={totalMarks}
              onChange={(e) => setTotalMarks(e.target.value)}
              placeholder="e.g., 20"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              disabled={isLoading}
              required
            />
          </div>
        </div>

        {/* Percentage Display */}
        {marksObtained && totalMarks && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Percentage Score
              </span>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {percentage}%
              </span>
            </div>
            <div className="mt-2 w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
              <div
                className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full transition-all"
                style={{ width: `${parseFloat(percentage)}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-blue-600 dark:bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isLoading && (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isLoading ? 'Adding Score...' : 'Add CIE Score'}
        </button>
      </form>

      {/* Info */}
      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          💡 <strong>Tip:</strong> Each CIE component (assignments, quizzes, practicals, projects) contributes to your overall internal evaluation score which makes up 40% of your final grade.
        </p>
      </div>
    </div>
  );
}
