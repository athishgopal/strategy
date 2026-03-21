'use client';

interface ExamCountdownCardProps {
  examDate: Date;
  subjectCode: string;
  subjectName: string;
  examType?: 'Midterm' | 'Final' | 'Supplementary';
}

export default function ExamCountdownCard({
  examDate,
  subjectCode,
  subjectName,
  examType = 'Final',
}: ExamCountdownCardProps) {
  const now = new Date();
  const daysRemaining = Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  const getRiskLevel = (days: number) => {
    if (days < 0) return { level: 'OVER', color: 'text-gray-600 bg-gray-100 dark:bg-gray-800', badge: '⏱️' };
    if (days <= 7) return { level: 'CRITICAL', color: 'text-red-700 bg-red-100 dark:bg-red-900', badge: '🔴' };
    if (days <= 15) return { level: 'HIGH', color: 'text-orange-700 bg-orange-100 dark:bg-orange-900', badge: '🟠' };
    if (days <= 30) return { level: 'MEDIUM', color: 'text-yellow-700 bg-yellow-100 dark:bg-yellow-900', badge: '🟡' };
    return { level: 'LOW', color: 'text-green-700 bg-green-100 dark:bg-green-900', badge: '🟢' };
  };

  const risk = getRiskLevel(daysRemaining);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const weeksDays = {
    weeks: Math.floor(Math.max(0, daysRemaining) / 7),
    days: Math.max(0, daysRemaining) % 7,
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {subjectCode}
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {subjectName}
          </p>
        </div>
        <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${risk.color}`}>
          {risk.badge} {risk.level}
        </span>
      </div>

      {/* Exam Type Badge */}
      <div className="mb-3">
        <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-2.5 py-1 rounded">
          {examType}
        </span>
      </div>

      {/* Countdown Display */}
      <div className="my-4 p-3 bg-gray-50 dark:bg-gray-800 rounded">
        {daysRemaining < 0 ? (
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
              Exam Completed
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-2">
              <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {daysRemaining}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                days remaining
              </p>
            </div>

            {weeksDays.weeks > 0 && (
              <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
                {weeksDays.weeks}w {weeksDays.days}d
              </p>
            )}
          </>
        )}
      </div>

      {/* Exam Date */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Scheduled for: <span className="font-medium text-gray-900 dark:text-gray-100">{formatDate(examDate)}</span>
        </p>
      </div>

      {/* Urgency Message */}
      {daysRemaining > 0 && daysRemaining <= 7 && (
        <div className="mt-3 p-2 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded">
          <p className="text-xs text-red-700 dark:text-red-200 font-medium">
            ⚠️ High priority - Study crucial topics first!
          </p>
        </div>
      )}
    </div>
  );
}
