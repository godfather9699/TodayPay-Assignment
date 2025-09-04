import React from "react";

interface ProgressBarProps {
  current: number; 
  total: number;   
}

const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="mb-8">
      {/* Progress Bar */}
      <div className="w-full bg-slate-200 rounded-full h-3 mb-4 overflow-hidden shadow-inner">
        <div
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={current}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-label={`Question ${current} of ${total}`}
        ></div>
      </div>
      
      {/* Progress Text */}
      <div className="flex justify-between items-center">
        <p className="text-lg font-semibold text-slate-700">
          Question <span className="text-blue-600">{current}</span> of <span className="text-slate-600">{total}</span>
        </p>
        <div className="text-right">
          <span className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</span>
          <p className="text-sm text-slate-500">Complete</p>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;