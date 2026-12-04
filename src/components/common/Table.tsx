import React, { ReactNode } from 'react';

interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
  isLoading?: boolean;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'No records found.',
  isLoading = false,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full p-8 text-center text-slate-400 text-sm">
        Loading records...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full py-12 px-4 text-center text-slate-500 text-sm border rounded-2xl bg-slate-50/50">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm text-slate-600 border-collapse">
        <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500 tracking-wider">
          <tr>
            {columns.map((col, index) => (
              <th key={index} scope="col" className={`px-5 py-3.5 ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map(item => (
            <tr key={keyExtractor(item)} className="hover:bg-slate-50/80 transition-colors">
              {columns.map((col, cIndex) => (
                <td key={cIndex} className={`px-5 py-4 ${col.className || ''}`}>
                  {col.render ? col.render(item) : col.accessor ? String(item[col.accessor] ?? '') : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
