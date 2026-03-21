'use client';

import { useState } from 'react';
import { updateSubjectTarget } from '@/app/actions/subjects';
import { useToast } from '@/lib/toast-context';

interface TargetGpaFormProps {
  subjects: any[];
}

export default function TargetGpaForm({ subjects }: TargetGpaFormProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    subjects.length > 0 ? subjects[0].id : null
  );
  const [targetGpa, setTargetGpa] = useState<string>(
    selectedSubjectId ? (subjects.find((s) => s.id === selectedSubjectId)?.targetGp || '8.0') : '8.0'
  );
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subjectId = parseInt(e.target.value);
    setSelectedSubjectId(subjectId);
    const subject = subjects.find((s) => s.id === subjectId);
    setTargetGpa(subject?.targetGp || '8.0');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) {
      addToast('Please select a subject', 'error', 3000);
      return;
    }

    const gpa = parseFloat(targetGpa);
    if (isNaN(gpa) || gpa < 0 || gpa > 10) {
      addToast('Please enter a valid GPA between 0 and 10', 'error', 3000);
      return;
    }

    setLoading(true);
    try {
      const result = await updateSubjectTarget(selectedSubjectId, gpa.toString());

      if (result.success) {
        addToast(`Target updated to ${gpa.toFixed(2)}!`, 'success', 3000);
        setTargetGpa(gpa.toString());
      } else {
        addToast(result.error || 'Failed to update target', 'error', 3000);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred';
      addToast(errorMsg, 'error', 3000);
      console.error('Target update error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Subject Selection */}
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Subject <span className="text-red-500">*</span>
        </label>
        <select
          id="subject"
          value={selectedSubjectId || ''}
          onChange={handleSubjectChange}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
        >
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.subjectCode} - {subject.subjectName}
            </option>
          ))}
        </select>
      </div>

      {/* Current Stats */}
      {selectedSubject && (
        <div className="grid grid-cols-2 gap-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Current CIE</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {(selectedSubject.stats.ciePercentage || 0).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Required Exam</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {(selectedSubject.stats.requiredExamPercentage || 0).toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {/* GPA Input */}
      <div>
        <label htmlFor="targetGpa" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Target GPA (0-10) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="number"
            id="targetGpa"
            value={targetGpa}
            onChange={(e) => setTargetGpa(e.target.value)}
            min="0"
            max="10"
            step="0.1"
            required
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            placeholder="8.0"
          />
          <span className="absolute right-4 top-2.5 text-gray-600 dark:text-gray-400">
            {targetGpa && !isNaN(parseFloat(targetGpa)) ? parseFloat(targetGpa).toFixed(2) : '0.00'}
          </span>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          Enter your desired GPA for this subject
        </p>
      </div>

      {/* Guidance */}
      {selectedSubject && targetGpa && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg text-sm">
          <p className="text-blue-900 dark:text-blue-100">
            To achieve <strong>{parseFloat(targetGpa).toFixed(2)}</strong> GPA with current{' '}
            <strong>{(selectedSubject.stats.ciePercentage || 0).toFixed(1)}%</strong> CIE:
          </p>
          <p className="text-blue-800 dark:text-blue-200 mt-2 font-semibold">
            Required Exam: <span className="text-blue-600 dark:text-blue-300">{(selectedSubject.stats.requiredExamPercentage || 0).toFixed(1)}%</span>
          </p>
          {selectedSubject.stats.isPossible ? (
            <p className="text-green-700 dark:text-green-200 text-xs mt-2">
              ✅ This target is achievable based on your current performance
            </p>
          ) : (
            <p className="text-red-700 dark:text-red-200 text-xs mt-2">
              ⚠️ This target may be challenging - consider adjusting your goal
            </p>
          )}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Updating...' : 'Update Target GPA'}
      </button>
    </form>
  );
}
