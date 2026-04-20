'use client';

import { useState } from 'react';
import Link from 'next/link';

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

interface StudentAnalyticsClientProps {
  student: Student;
  subjects: StudentSubject[];
  studentIdNum: number;
}

export default function StudentAnalyticsClient({
  student,
  subjects,
  studentIdNum,
}: StudentAnalyticsClientProps) {
  const [activeSection, setActiveSection] = useState<'overview' | 'subjects' | 'targets'>(
    'overview'
  );

  // Calculate stats
  const totalSubjects = subjects.length;
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
  const coreSubjects = subjects.filter((s) => s.category === 'Core').length;
  const electiveSubjects = subjects.filter((s) => s.category === 'Elective').length;
  const labSubjects = subjects.filter((s) => s.category === 'Lab').length;
  const avgTargetGpa =
    totalSubjects > 0
      ? (
          subjects.reduce((sum, s) => {
            const target = parseFloat(s.studentTargetGpa || s.targetGp || '0');
            return sum + target;
          }, 0) / totalSubjects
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
              📊 Analytics & Performance
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Comprehensive analysis for {student.studentName} ({student.studentId})
            </p>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                  Total Subjects
                </p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{totalSubjects}</p>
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
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Avg GPA</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {avgTargetGpa}
                </p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                  Categories
                </p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-300">
                  {coreSubjects}C {electiveSubjects}E {labSubjects}L
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveSection('overview')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 ${
                activeSection === 'overview'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveSection('subjects')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 ${
                activeSection === 'subjects'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Subject Breakdown
            </button>
            <button
              onClick={() => setActiveSection('targets')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 ${
                activeSection === 'targets'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Targets & Goals
            </button>
          </div>
        </div>

        {/* Content */}
        {activeSection === 'overview' && (
          <div className="grid gap-6">
            {totalSubjects === 0 ? (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  No subjects enrolled yet. Add your first subject to see analytics.
                </p>
                <Link
                  href={`/students/${studentIdNum}/add-subject`}
                  className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                >
                  ➕ Add Subject
                </Link>
              </div>
            ) : (
              <>
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
                  <h2 className="text-2xl font-bold mb-2">📈 Performance Overview</h2>
                  <p className="text-blue-100 mb-4">
                    You're enrolled in {totalSubjects} subject{totalSubjects !== 1 ? 's' : ''} across{' '}
                    {coreSubjects} core, {electiveSubjects} elective, and {labSubjects} lab
                    categories.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                      Subject Distribution
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">Core Subjects</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{
                                width: `${totalSubjects > 0 ? (coreSubjects / totalSubjects) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-white w-8">
                            {coreSubjects}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">Elective Subjects</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-600 rounded-full"
                              style={{
                                width: `${totalSubjects > 0 ? (electiveSubjects / totalSubjects) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-white w-8">
                            {electiveSubjects}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">Lab Subjects</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-orange-600 rounded-full"
                              style={{
                                width: `${totalSubjects > 0 ? (labSubjects / totalSubjects) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-white w-8">
                            {labSubjects}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                      Credits by Category
                    </h3>
                    <div className="space-y-3">
                      {coreSubjects > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-400">Core</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {subjects.filter((s) => s.category === 'Core').reduce((sum, s) => sum + s.credits, 0)}{' '}
                            credits
                          </span>
                        </div>
                      )}
                      {electiveSubjects > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-400">Elective</span>
                          <span className="font-bold text-green-600 dark:text-green-400">
                            {subjects.filter((s) => s.category === 'Elective').reduce((sum, s) => sum + s.credits, 0)}{' '}
                            credits
                          </span>
                        </div>
                      )}
                      {labSubjects > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-400">Lab</span>
                          <span className="font-bold text-orange-600 dark:text-orange-400">
                            {subjects.filter((s) => s.category === 'Lab').reduce((sum, s) => sum + s.credits, 0)}{' '}
                            credits
                          </span>
                        </div>
                      )}
                      <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between">
                        <span className="font-semibold text-gray-900 dark:text-white">Total</span>
                        <span className="font-bold text-purple-600 dark:text-purple-400">
                          {totalCredits} credits
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeSection === 'subjects' && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Subject Breakdown</h2>
            {subjects.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No subjects to display</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Subject Code
                      </th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Subject Name
                      </th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Credits
                      </th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Category
                      </th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Target GPA
                      </th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject, idx) => (
                      <tr
                        key={subject.id}
                        className={`border-b border-gray-200 dark:border-gray-700 ${
                          idx % 2 === 0
                            ? 'bg-white dark:bg-gray-900'
                            : 'bg-gray-50 dark:bg-gray-800'
                        }`}
                      >
                        <td className="px-4 py-3 font-mono text-sm font-semibold text-gray-900 dark:text-white">
                          {subject.subjectCode}
                        </td>
                        <td className="px-4 py-3 text-gray-900 dark:text-white">
                          {subject.subjectName}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">
                          {subject.credits}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                            {subject.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-purple-600 dark:text-purple-400">
                          {subject.studentTargetGpa || subject.targetGp}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Link
                            href={`/students/${studentIdNum}/subjects/${subject.subjectId}`}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeSection === 'targets' && (
          <div className="grid gap-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Academic Targets
              </h2>
              {subjects.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400">
                  No targets to display. Add subjects to set targets.
                </p>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                      Overall Average GPA Target
                    </h3>
                    <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                      {avgTargetGpa}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Based on {totalSubjects} subject{totalSubjects !== 1 ? 's' : ''}
                    </p>
                  </div>

                  <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                      Subject Target Range
                    </h3>
                    {subjects.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Minimum: {Math.min(...subjects.map((s) => parseFloat(s.studentTargetGpa || s.targetGp || '0'))).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Maximum: {Math.max(...subjects.map((s) => parseFloat(s.studentTargetGpa || s.targetGp || '0'))).toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
