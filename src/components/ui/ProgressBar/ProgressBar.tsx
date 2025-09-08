// components/ui/ProgressBar.tsx
import { useId } from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  description?: string;
}

export function AccessibleProgressBar({ value, max, label, description }: ProgressBarProps) {
  const percentage = Math.round((value / max) * 100);
  const progressId = useId();
  const descriptionId = useId();

  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <label id={`${progressId}-label`} className="text-sm font-medium">
          {label}
        </label>
        <span aria-hidden="true">{percentage}%</span>
      </div>
      
      {description && (
        <p id={descriptionId} className="text-sm text-gray-600">
          {description}
        </p>
      )}
      
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-labelledby={`${progressId}-label`}
          aria-describedby={description ? descriptionId : undefined}
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {/* Anuncio para screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {label}: {percentage}% completado
      </div>
    </div>
  );
}