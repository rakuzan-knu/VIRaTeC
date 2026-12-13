import { cn } from '@/shared/lib';

interface DataTableProps {
  rows: string[][];
  flags: number[][];
}

export function DataTable({ rows, flags }: DataTableProps) {
  const [head = [], ...body] = rows;
  return (
    <div
      className="overflow-x-auto rounded-control border border-border-default bg-bg-card"
      tabIndex={0}
      role="region"
      aria-label={head.join(', ')}
    >
      <table className="w-full border-collapse text-left text-label">
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-3 py-2 font-semibold text-text-primary">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((cells, r) => (
            <tr key={`${r}-${cells[0]}`} className="border-t border-border-default">
              {cells.map((cell, c) => (
                <td
                  key={c}
                  className={cn(
                    'px-3 py-2 text-text-muted',
                    flags.some(([row, column]) => row === r && column === c) &&
                      'bg-chart-amber/15 text-text-primary',
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
