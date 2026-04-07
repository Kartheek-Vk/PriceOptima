export default function DataTable({ columns, rows, emptyText = 'No records found.' }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-white/8 bg-slate-950/50">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/6 text-sm">
          <thead className="bg-white/[0.04] text-left text-slate-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6 bg-transparent text-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-slate-500" colSpan={columns.length}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id || row._id || index} className="transition hover:bg-white/[0.03]">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3.5 align-top">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
