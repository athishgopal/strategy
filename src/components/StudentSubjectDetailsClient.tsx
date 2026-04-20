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

interface StudentSubjectDetailsClientProps {
  student: Student;
  subject: StudentSubject;
  studentIdNum: number;
  subjectIdNum: number;
}

export default function StudentSubjectDetailsClient({
  student,
  subject,
  studentIdNum,
  subjectIdNum,
}: StudentSubjectDetailsClientProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'cie' | 'exam' | 'syllabus' | 'target'>(
    'overview'
  );

  const targetGpa = parseFloat(subject.studentTargetGpa || subject.targetGp || '0');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/students/${studentIdNum}/subjects`}
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2 mb-6"
          >
            ← Back to Subjects
          </Link>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8 mb-8">
            <div className="mb-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mb-2">
                {subject.subjectCode}
              </p>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {subject.subjectName}
              </h1>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-semibold text-sm">
                  {student.studentName} ({student.studentId})
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold text-sm">
                  {subject.category}
                </span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Credits</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{subject.credits}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Target GPA</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {targetGpa.toFixed(2)}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Status</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-300">Active</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">Enrollment</p>
                <p className="text-sm font-semibold text-orange-700 dark:text-orange-300">
                  {subject.semesterYear || 'Current'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex gap-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('cie')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'cie'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              CIE Scores
            </button>
            <button
              onClick={() => setActiveTab('exam')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'exam'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Exam Results
            </button>
            <button
              onClick={() => setActiveTab('syllabus')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'syllabus'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Syllabus Progress
            </button>
            <button
              onClick={() => setActiveTab('target')}
              className={`py-4 px-2 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'target'
                  ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              Target & Planning
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid gap-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
              <h2 className="text-2xl font-bold mb-2">📚 Subject Overview</h2>
              <p className="text-blue-100 mb-4">
                This is your student-specific interface for {subject.subjectName}. You can add CIE
                scores, track exam results, monitor syllabus progress, and set academic targets here.
              </p>
              <div className="flex gap-4 flex-wrap">
                <button
                  onClick={() => setActiveTab('cie')}
                  className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                >
                  Add CIE Score
                </button>
                <button
                  onClick={() => setActiveTab('exam')}
                  className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                >
                  Record Exam Result
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Subject Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Subject Code</p>
                    <p className="font-mono font-semibold text-gray-900 dark:text-white">
                      {subject.subjectCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Category</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{subject.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Credits</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{subject.credits}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Target GPA</p>
                    <p className="font-semibold text-purple-600 dark:text-purple-400">
                      {targetGpa.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Enrollment Details
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Student</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {student.studentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Student ID</p>
                    <p className="font-mono font-semibold text-gray-900 dark:text-white">
                      {student.studentId}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Semester/Year</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {subject.semesterYear || 'Current'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Enrollment Date</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {new Date(subject.enrollmentDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cie' && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              CIE (Continuous Internal Evaluation) Scores
            </h2>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
              <p className="text-blue-800 dark:text-blue-200">
                📝 CIE Score entry feature will be integrated here. You can add assignments, quiz
                scores, practical evaluations, and project marks for this subject.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Coming soon: Add, view, and manage all your CIE assessments for this subject.
            </p>
          </div>
        )}

        {activeTab === 'exam' && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Exam Results</h2>
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 mb-6">
              <p className="text-green-800 dark:text-green-200">
                📊 Exam result tracking will be available here. Record your midterm, final, and
                supplementary exam scores.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Coming soon: Add exam results, view grades, and track your exam performance over time.
            </p>
          </div>
        )}

        {activeTab === 'syllabus' && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Syllabus Progress Tracking
            </h2>
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6 mb-6">
              <p className="text-purple-800 dark:text-purple-200">
                📚 Track your progress through each module and topic of the syllabus. Monitor which
                topics you've covered, revised, and mastered.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Coming soon: Add topics, track progress percentage, set priorities, and monitor your
              study timeline.
            </p>
          </div>
        )}

        {activeTab === 'target' && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Target & Planning
            </h2>
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-6 mb-6">
              <p className="text-orange-800 dark:text-orange-200">
                🎯 Set and track your academic targets. Calculate the minimum exam score needed to
                achieve your target GPA.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Current Target</h3>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {targetGpa.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">GPA Target</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Planning Features
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Calculate required exam score, view GPA calculation breakdown, and plan your study
                  schedule.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
