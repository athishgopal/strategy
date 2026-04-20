'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { removeSubjectFromStudent } from '@/app/actions/student-subjects';
import ToastDisplay from '@/components/ToastDisplay';
import { useToast } from '@/lib/toast-context';

interface Student {
  id: number;
  studentName: string;
  studentId: string;
  email: string | null;
  enrollmentYear: number | null;
}

interface StudentSubject {
  id: number;
  studentId: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  category: string;
  targetGp: string;
  studentTargetGpa: string;
  semesterYear: string | null;
  enrollmentDate: Date;
}

interface StudentSubjectsClientProps {
  student: Student;
  subjects: StudentSubject[];
  studentIdNum: number;
}

export default function StudentSubjectsClient({
  student,
  subjects,
  studentIdNum,
}: StudentSubjectsClientProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [removeConfirm, setRemoveConfirm] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const handleRemoveSubject = async (subject: StudentSubject) => {
    setRemovingId(subject.id);
    try {
      const result = await removeSubjectFromStudent(studentIdNum, subject.subjectId);
      if (result.success) {
        addToast(
          `Removed ${subject.subjectCode} - ${subject.subjectName}`,
          'success'
        );
        setRemoveConfirm(null);
        setTimeout(() => {
          router.refresh();
        }, 1000);
      } else {
        addToast(result.error || 'Failed to remove subject', 'error');
      }
    } catch (error) {
      console.error('Error removing subject:', error);
      addToast('Failed to remove subject. Please try again.', 'error');
    } finally {
      setRemovingId(null);
    }
  };

  // Calculate stats
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
  const avgTargetGpa =
    subjects.length > 0
      ? (
          subjects.reduce((sum, s) => {
            const target = parseFloat(s.studentTargetGpa || s.targetGp || '0');
            return sum + target;
          }, 0) / subjects.length
        ).toFixed(2)
      : '0.00';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
      <div className="max-w-7xl mx-auto">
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
              My Subjects
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Showing {subjects.length} subject{subjects.length !== 1 ? 's' : ''} for{' '}
              <span className="font-semibold">{student.studentName}</span> ({student.studentId})
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Total Subjects</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{subjects.length}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Total Credits</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">{totalCredits}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Avg Target GPA</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{avgTargetGpa}</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Core Subjects</p>
                <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                  {subjects.filter((s) => s.category === 'Core').length}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Link
              href={`/students/${studentIdNum}/add-subject`}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center gap-2"
            >
              <span>➕</span> Add More Subjects
            </Link>
            <Link
              href={`/students/${studentIdNum}/analytics`}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              View Analytics
            </Link>
          </div>
        </div>

        {/* Subjects Grid */}
        {subjects.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              You haven't added any subjects yet.
            </p>
            <Link
              href={`/students/${studentIdNum}/add-subject`}
              className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
            >
              ➕ Add Your First Subject
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href={`/students/${studentIdNum}/subjects/${subject.subjectId}`}
                className="group relative"
              >
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-lg dark:hover:shadow-blue-900/20 hover:border-blue-400 dark:hover:border-blue-500 transition-all h-full flex flex-col">
                  {/* Subject Header */}
                  <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mb-1">
                      {subject.subjectCode}
                    </p>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      {subject.subjectName}
                    </h3>
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      {subject.category}
                    </span>
                  </div>

                  {/* Subject Details */}
                  <div className="space-y-3 flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Credits</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {subject.credits}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Target GPA</span>
                      <span className="font-semibold text-purple-600 dark:text-purple-400">
                        {subject.studentTargetGpa || subject.targetGp}
                      </span>
                    </div>
                    {subject.semesterYear && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Semester</span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {subject.semesterYear}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    {removeConfirm === subject.id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleRemoveSubject(subject);
                          }}
                          disabled={removingId === subject.id}
                          className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 transition font-semibold"
                        >
                          {removingId === subject.id ? 'Removing...' : 'Confirm Remove'}
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setRemoveConfirm(null);
                          }}
                          disabled={removingId === subject.id}
                          className="flex-1 px-3 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded text-sm hover:bg-gray-400 dark:hover:bg-gray-500 disabled:opacity-50 transition font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setRemoveConfirm(subject.id);
                        }}
                        className="w-full px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded text-sm hover:bg-red-200 dark:hover:bg-red-900/50 transition font-semibold"
                      >
                        🗑️ Remove Subject
                      </button>
                    )}
                  </div>

                  {/* View Details Link */}
                  <div className="mt-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold group-hover:underline">
                      View Details & Add Scores →
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <ToastDisplay />
    </div>
  );
}
