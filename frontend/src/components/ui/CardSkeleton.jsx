import React from 'react';

const Line = ({ className = '' }) => (
  <div className={`shimmer-bg animate-shimmer rounded-md bg-secondary-200/60 ${className}`} />
);

const CardSkeleton = ({ count = 1 }) => {
  return (
    <>
      {[...Array(count)].map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-secondary-200/80 bg-white p-5 shadow-card"
        >
          <div className="flex items-start justify-between">
            <div className="w-2/3 space-y-3">
              <Line className="h-3.5 w-1/2" />
              <Line className="h-8 w-2/3" />
              <Line className="h-3 w-1/3" />
            </div>
            <Line className="h-11 w-11 rounded-xl" />
          </div>
        </div>
      ))}
    </>
  );
};

export default CardSkeleton;
