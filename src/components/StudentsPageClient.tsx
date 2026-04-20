'use client';

import { useState } from 'react';
import Link from 'next/link';
import AddStudentModal from '@/components/AddStudentModal';
import { deleteStudent } from '@/app/actions/students';
import { useRouter } from 'next/navigation';

interface Student {
  id: number;
  studentName: string;
  studentId: string;
  email: string | null;
  enrollmentYear: number | null;
  createdAt: Date | null;
}

interface StudentsPageClientProps {
  students: Student[];
}

export default function StudentsPageClient({ students }: StudentsPageClientProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (studentId: number) => {
    setDeletingId(studentId);
    try {
      const result = await deleteStudent(studentId);
      if (result.success) {
        router.refresh();
        setDeleteConfirm(null);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-black p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header with Add Button */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                👥 Student Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {students.length} student{students.length !== 1 ? 's' : ''} registered
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center gap-2"
            >
              <span>➕</span> Add Student
            </button>
          </div>

          {students.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                No students added yet. Add your first student to get started.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                ➕ Add First Student
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
              {/* Students Table */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Student ID
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Name
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Email
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Enrollment Year
                        </th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student, index) => (
                        <tr
                          key={student.id}
                          className={`border-b border-gray-200 dark:border-gray-700 ${
                            index % 2 === 0
                              ? 'bg-white dark:bg-gray-900'
                              : 'bg-gray-50 dark:bg-gray-800'
                          } hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                        >
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-semibold text-sm">
                              {student.studentId}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900 dark:text-white">
                              {student.studentName}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                            {student.email ? (
                              <a
                                href={`mailto:${student.email}`}
                                className="text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                {student.email}
                              </a>
                            ) : (
                              <span className="text-gray-500 dark:text-gray-500">—</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                            {student.enrollmentYear || '—'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {deleteConfirm === student.id ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleDelete(student.id)}
                                    disabled={deletingId === student.id}
                                    className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 transition"
                                  >
                                    {deletingId === student.id ? 'Deleting...' : 'Confirm'}
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirm(null)}
                                    disabled={deletingId === student.id}
                                    className="px-3 py-1 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded text-sm hover:bg-gray-400 dark:hover:bg-gray-500 disabled:opacity-50 transition"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div className="flex gap-2">
                                  <Link
                                    href={`/students/${student.id}`}
                                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-sm hover:bg-blue-200 dark:hover:bg-blue-900/50 transition font-semibold"
                                  >
                                    📊 Dashboard
                                  </Link>
                                  <button
                                    onClick={() => setDeleteConfirm(student.id)}
                                    className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded text-sm hover:bg-red-200 dark:hover:bg-red-900/50 transition"
                                  >
                                    🗑️ Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Info Banner */}
              <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>ℹ️ Info:</strong> Each student record can be used to track their academic progress, CIE scores, and exam results separately.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <AddStudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
