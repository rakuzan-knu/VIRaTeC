interface LearningTableProps {
  title: string;
  header: string[];
  rows: string[][];
  empty: string;
}

export function LearningTable({ title, header, rows, empty }: LearningTableProps) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-display text-lg font-medium text-white">{title}</h3>
      {rows.length ? (
        <div className="overflow-x-auto rounded-control border border-white/10">
          <table className="w-full border-collapse text-left text-label">
            <thead className="text-viratec-subtle">
              <tr className="border-b border-white/8">
                {header.map((cell) => (
                  <th key={cell} scope="col" className="px-3 py-2 font-medium">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-white/6 align-top last:border-0">
                  {row.map((cell, k) => (
                    <td key={k} className="px-3 py-2 whitespace-pre-wrap text-viratec-muted">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-label text-viratec-subtle">{empty}</p>
      )}
    </section>
  );
}
