import React from 'react';

const Bar = ({ className = '' }) => (
  <div className={`shimmer-bg animate-shimmer rounded bg-secondary-200/60 ${className}`} />
);

const TableSkeleton = ({ rows = 5, columns = 4 }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-secondary-200 bg-secondary-50/70">
            {[...Array(columns)].map((_, index) => (
              <th key={index} className="px-6 py-3.5">
                <Bar className="h-3 w-24" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {[...Array(rows)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {[...Array(columns)].map((_, colIndex) => (
                <td key={colIndex} className="px-6 py-4">
                  <Bar className="h-4 w-full" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableSkeleton;
