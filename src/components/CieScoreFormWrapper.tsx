'use client';

import { useState } from 'react';
import CieScoreForm from '@/components/CieScoreForm';

interface CieScoreFormWrapperProps {
  subject: {
    id: number;
    subjectCode: string;
    subjectName: string;
    credits: number;
  };
  studentId: number;
}

export default function CieScoreFormWrapper({ subject, studentId }: CieScoreFormWrapperProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full text-left p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors border border-gray-300 dark:border-gray-600"
      >
        <p className="font-medium text-gray-900 dark:text-white">{subject.subjectCode}</p>
        <p className="text-xs text-gray-600 dark:text-gray-400">{subject.subjectName}</p>
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between p-3 bg-blue-100 dark:bg-blue-900 rounded-lg border border-blue-300 dark:border-blue-700">
        <div>
          <p className="font-semibold text-blue-900 dark:text-blue-100">{subject.subjectCode}</p>
          <p className="text-xs text-blue-800 dark:text-blue-200">{subject.subjectName}</p>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-blue-900 dark:text-blue-100 hover:text-blue-700 dark:hover:text-blue-300"
        >
          ✕
        </button>
      </div>
      <CieScoreForm
        subjectId={subject.id}
        subjectCode={subject.subjectCode}
        subjectName={subject.subjectName}
        studentId={studentId}
        onSuccess={() => setIsOpen(false)}
      />
    </div>
  );
}
