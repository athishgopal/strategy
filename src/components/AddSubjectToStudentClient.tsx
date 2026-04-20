'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addSubjectToStudent } from '@/app/actions/student-subjects';
import ToastDisplay from '@/components/ToastDisplay';
import { useToast } from '@/lib/toast-context';

interface Student {
  id: number;
  studentName: string;
  studentId: string;
  email: string | null;
  enrollmentYear: number | null;
}

interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  targetGp: string;
  category: string;
}

interface AddSubjectToStudentClientProps {
  student: Student;
  availableSubjects: Subject[];
  studentIdNum: number;
  enrolledCount: number;
}

export default function AddSubjectToStudentClient({
  student,
  availableSubjects,
  studentIdNum,
  enrolledCount,
}: AddSubjectToStudentClientProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [selectedSubjects, setSelectedSubjects] = useState<Set<number>>(new Set());
  const [semesterYear, setSemesterYear] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleSubject = (subjectId: number) => {
    const newSelected = new Set(selectedSubjects);
    if (newSelected.has(subjectId)) {
      newSelected.delete(subjectId);
    } else {
      newSelected.add(subjectId);
    }
    setSelectedSubjects(newSelected);
  };

  const handleAddSubjects = async () => {
    if (selectedSubjects.size === 0) {
      addToast('Please select at least one subject', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const results = await Promise.all(
        Array.from(selectedSubjects).map((subjectId) =>
          addSubjectToStudent(studentIdNum, subjectId, semesterYear || undefined)
        )
      );

      const successCount = results.filter((r) => r.success).length;
      const failCount = results.filter((r) => !r.success).length;

      if (failCount === 0) {
        addToast(
          `Successfully added ${successCount} subject${successCount !== 1 ? 's' : ''}!`,
          'success'
        );
        setTimeout(() => {
          router.push(`/students/${studentIdNum}`);
        }, 1500);
      } else {
        addToast(
          `Added ${successCount} subject${successCount !== 1 ? 's' : ''}, but ${failCount} failed`,
          'error'
        );
      }
    } catch (error) {
      console.error('Error adding subjects:', error);
      addToast('Failed to add subjects. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/students/${studentIdNum}`}
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2 mb-6"
          >
            ← Back to Dashboard
          </Link>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8 mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Add Subjects for {student.studentName}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Student ID: <span className="font-semibold">{student.studentId}</span>
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              You currently have {enrolledCount} subject{enrolledCount !== 1 ? 's' : ''} enrolled.
              Select the subjects you want to add below.
            </p>
          </div>
        </div>

        {/* Semester Year Input */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 mb-8">
          <label className="block mb-4">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
              Semester / Year (Optional)
            </span>
            <input
              type="text"
              value={semesterYear}
              onChange={(e) => setSemesterYear(e.target.value)}
              placeholder="e.g., 3rd Semester, Fall 2025"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>

        {/* Subjects List */}
        {availableSubjects.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center mb-8">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              You're already enrolled in all available subjects!
            </p>
            <Link
              href={`/students/${studentIdNum}`}
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Available Subjects ({availableSubjects.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableSubjects.map((subject) => (
                  <label
                    key={subject.id}
                    className={`relative p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedSubjects.has(subject.id)
                        ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedSubjects.has(subject.id)}
                        onChange={() => handleToggleSubject(subject.id)}
                        className="mt-1 w-5 h-5 text-blue-600 dark:text-blue-400 rounded cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                              {subject.subjectCode}
                            </p>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {subject.subjectName}
                            </h3>
                          </div>
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 whitespace-nowrap ml-2">
                            {subject.category}
                          </span>
                        </div>
                        <div className="flex gap-6 text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            Credits: <span className="font-semibold">{subject.credits}</span>
                          </span>
                          <span className="text-purple-600 dark:text-purple-400 font-semibold">
                            Target GPA: {subject.targetGp}
                          </span>
                        </div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Selection Summary */}
            {selectedSubjects.size > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Selected Subjects ({selectedSubjects.size})
                </h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {availableSubjects
                    .filter((s) => selectedSubjects.has(s.id))
                    .map((subject) => (
                      <div
                        key={subject.id}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-blue-200 dark:bg-blue-800 text-blue-900 dark:text-blue-100 text-sm font-semibold"
                      >
                        {subject.subjectCode} - {subject.subjectName}
                        <button
                          onClick={() => handleToggleSubject(subject.id)}
                          className="ml-2 hover:text-blue-700 dark:hover:text-blue-200"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                </div>
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  Total Credits:{' '}
                  <span className="font-bold">
                    {availableSubjects
                      .filter((s) => selectedSubjects.has(s.id))
                      .reduce((sum, s) => sum + s.credits, 0)}
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleAddSubjects}
                disabled={isLoading || selectedSubjects.size === 0}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                {isLoading ? 'Adding...' : `Add ${selectedSubjects.size} Subject${selectedSubjects.size !== 1 ? 's' : ''}`}
              </button>
              <Link
                href={`/students/${studentIdNum}`}
                className="px-6 py-3 bg-gray-600 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors font-semibold"
              >
                Cancel
              </Link>
            </div>
          </>
        )}
      </div>

      <ToastDisplay />
    </div>
  );
}
