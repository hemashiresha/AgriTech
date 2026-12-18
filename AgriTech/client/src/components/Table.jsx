import React from 'react';

const Table = ({
  headers = [],
  data = [],
  renderRow,
  className = '',
  emptyMessage = 'No records available',
}) => {
  return (
    <div
      className={`w-full overflow-x-auto rounded-2xl border border-[#e6e1d3] bg-white ${className}`}
    >
      <table className="min-w-full divide-y divide-[#efeade]">
        <thead className="bg-[#f8f5ec]">
          <tr>
            {headers.map((header, idx) => (
              <th
                key={idx}
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-bold text-[#4b6355] uppercase tracking-wider whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#efeade] bg-white">
          {data.length > 0 ? (
            data.map((item, index) => renderRow(item, index))
          ) : (
            <tr>
              <td
                colSpan={headers.length}
                className="px-6 py-10 text-center text-sm text-[#648270]"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
