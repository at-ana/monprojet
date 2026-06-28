import React from 'react';

const Table = ({
  columns,
  data,
  onRowClick,
  className = '',
  hoverable = true,
  responsive = true,
  emptyMessage = 'Aucune donnée disponible',
}) => {
  const wrapperClasses = responsive ? 'overflow-x-auto' : '';

  return (
    <div className={wrapperClasses}>
      <table className={`min-w-full ${className}`}>
        <thead>
          <tr className="border-b border-secondary-200 bg-secondary-50/70">
            {columns.map((column, index) => (
              <th
                key={index}
                className="whitespace-nowrap px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-secondary-500"
                style={{ width: column.width }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-secondary-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                onClick={() => onRowClick && onRowClick(row)}
                className={[
                  'transition-colors duration-150',
                  hoverable ? 'hover:bg-primary-50/50' : '',
                  onRowClick ? 'cursor-pointer' : '',
                ].join(' ')}
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className="whitespace-nowrap px-6 py-4 text-sm text-secondary-700"
                  >
                    {column.render ? column.render(row, rowIndex) : row[column.accessor]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
