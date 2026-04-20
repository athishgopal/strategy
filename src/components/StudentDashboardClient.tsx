'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Student {
  id: number;
  studentName: string;
  studentId: string;
  email: string | null;
  enrollmentYear: number | null;
  createdAt: Date | null;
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

interface StudentDashboardClientProps {
  student: Student;
  enrolledSubjects: StudentSubject[];
  studentIdNum: number;
}

export default function StudentDashboardClient({
  student,
  enrolledSubjects,
  studentIdNum,
}: StudentDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'subjects'>('overview');

  // Calculate stats
  const totalSubjects = enrolledSubjects.length;
  const totalCredits = enrolledSubjects.reduce((sum, s) => sum + s.credits, 0);
  const avgTargetGpa =
    totalSubjects > 0
      ? (
          enrolledSubjects.reduce((sum, s) => {
            const target = parseFloat(s.studentTargetGpa || s.targetGp || '0');
            return sum + target;
          }, 0) / totalSubjects
        ).toFixed(2)
      : '0.00';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Student Info */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/students"
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
            >
              ← Back to Students
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8 mb-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                    {student.studentName}
                  </h1>
                  <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-semibold text-lg">
                    {student.studentId}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {student.email && (
                    <a
                      href={`mailto:${student.email}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {student.email}
                    </a>
                  )}
                  {student.email && student.enrollmentYear && ' • '}
                  {student.enrollmentYear && `Enrolled: ${student.enrollmentYear}`}
                </p>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                      Subjects Enrolled
                    </p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                      {totalSubjects}
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                      Total Credits
                    </p>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {totalCredits}
                    </p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                      Avg Target GPA
                    </p>
                    <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                      {avgTargetGpa}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href={`/students/${studentIdNum}/add-subject`}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                <span>➕</span> Add Subject
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 ${
                activeTab === 'overview'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 ${
                activeTab === 'subjects'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              My Subjects ({totalSubjects})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid gap-6">
            {/* Welcome Card */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
              <h2 className="text-2xl font-bold mb-2">Welcome back, {student.studentName}! 👋</h2>
              <p className="text-blue-100 mb-4">
                You're enrolled in {totalSubjects} subject{totalSubjects !== 1 ? 's' : ''} with a
                total of {totalCredits} credits.
              </p>
              <div className="flex gap-4">
                {totalSubjects > 0 ? (
                  <>
                    <Link
                      href={`/students/${studentIdNum}/subjects`}
                      className="px-6 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                    >
                      View My Subjects
                    </Link>
                    <Link
                      href={`/students/${studentIdNum}/analytics`}
                      className="px-6 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors font-semibold"
                    >
                      View Analytics
                    </Link>
                  </>
                ) : (
                  <Link
                    href={`/students/${studentIdNum}/add-subject`}
                    className="px-6 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                  >
                    Get Started - Add Your First Subject
                  </Link>
                )}
              </div>
            </div>

            {/* Subjects Preview */}
            {totalSubjects > 0 && (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Recent Subjects
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {enrolledSubjects.slice(0, 3).map((subject) => (
                    <Link
                      key={subject.id}
                      href={`/students/${studentIdNum}/subjects/${subject.subjectId}`}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg dark:hover:shadow-blue-900/20 transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                            {subject.subjectCode}
                          </p>
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {subject.subjectName}
                          </h4>
                        </div>
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                          {subject.category}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm mt-4">
                        <span className="text-gray-600 dark:text-gray-400">
                          Credits: {subject.credits}
                        </span>
                        <span className="text-purple-600 dark:text-purple-400 font-semibold">
                          Target: {subject.studentTargetGpa || subject.targetGp}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
                {totalSubjects > 3 && (
                  <div className="mt-4">
                    <Link
                      href={`/students/${studentIdNum}/subjects`}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                    >
                      View all {totalSubjects} subjects →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'subjects' && (
          <div>
            {enrolledSubjects.length === 0 ? (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  You haven't added any subjects yet. Start by adding your first subject!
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
                {enrolledSubjects.map((subject) => (
                  <Link
                    key={subject.id}
                    href={`/students/${studentIdNum}/subjects/${subject.subjectId}`}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-lg dark:hover:shadow-blue-900/20 hover:border-blue-400 dark:hover:border-blue-500 transition-all"
                  >
                    <div className="mb-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mb-1">
                        {subject.subjectCode}
                      </p>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {subject.subjectName}
                      </h3>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Credits</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {subject.credits}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Category</span>
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                          {subject.category}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Target GPA
                        </span>
                        <span className="font-semibold text-purple-600 dark:text-purple-400">
                          {subject.studentTargetGpa || subject.targetGp}
                        </span>
                      </div>
                    </div>

                    {subject.semesterYear && (
                      <div className="text-xs text-gray-500 dark:text-gray-500 pt-4 border-t border-gray-200 dark:border-gray-800">
                        {subject.semesterYear}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
