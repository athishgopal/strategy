'use client';

interface ProgressBarProps {
  current: number;
  target: number;
  percentage: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function ProgressBar({
  current,
  target,
  percentage,
  label,
  showValue = true,
  size = 'md',
}: ProgressBarProps) {
  // Calculate color based on percentage
  const getColor = (pct: number) => {
    if (pct >= 90) return 'bg-green-500';
    if (pct >= 80) return 'bg-green-400';
    if (pct >= 70) return 'bg-yellow-500';
    if (pct >= 60) return 'bg-yellow-600';
    if (pct >= 50) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getSizeClasses = (s: string) => {
    switch (s) {
      case 'sm':
        return 'h-2';
      case 'lg':
        return 'h-4';
      default:
        return 'h-3';
    }
  };

  const percentageDisplay = Math.min(Math.round(percentage * 100) / 100, 100);
  const clampedPercentage = Math.min(percentage, 100);

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </span>
          {showValue && (
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {percentageDisplay.toFixed(1)}%
            </span>
          )}
        </div>
      )}

      {/* Progress bar background */}
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ${getSizeClasses(size)}`}>
        {/* Progress bar fill */}
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getColor(percentage)}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>

      {/* Optional: Show current/target values */}
      {showValue && target > 0 && (
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {current.toFixed(2)} / {target.toFixed(2)}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {percentage >= 100 ? '✅ Target Reached' : '📊 In Progress'}
          </span>
        </div>
      )}

      {/* Target indicator line (if applicable) */}
      {target > 0 && percentage < 100 && (
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Need {(target - current).toFixed(2)} more to reach target
        </div>
      )}
    </div>
  );
}
