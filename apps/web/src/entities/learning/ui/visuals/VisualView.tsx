import type { LearningVisual } from '../../model/types';
import { BarChart } from './BarChart';
import { DataTable } from './DataTable';
import { KeyList } from './KeyList';
import { LineChart } from './LineChart';
import { MapChart } from './MapChart';
import { PieChart } from './PieChart';
import { ScatterChart } from './ScatterChart';
import { SparkTile } from './SparkTile';
import { YearLegend } from './YearLegend';

interface VisualViewProps {
  visual: LearningVisual;
}

export function VisualView({ visual }: VisualViewProps) {
  switch (visual.type) {
    case 'bars':
      return (
        <div className="@container/chart">
          <BarChart groups={visual.groups} options={visual.options} />
        </div>
      );
    case 'yearLegend':
      return <YearLegend />;
    case 'keys':
      return <KeyList items={visual.items} />;
    case 'pie':
      return (
        <div className="@container/chart">
          <PieChart {...visual} />
        </div>
      );
    case 'lines':
      return (
        <div className="@container/chart">
          <LineChart {...visual} />
        </div>
      );
    case 'scatter':
      return (
        <div className="@container/chart">
          <ScatterChart {...visual} />
        </div>
      );
    case 'map':
      return <MapChart {...visual} />;
    case 'table':
      return <DataTable {...visual} />;
    case 'tiles':
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {visual.items.map((item) => (
            <SparkTile key={item.title} {...item} />
          ))}
        </div>
      );
    case 'note':
      return (
        <blockquote className="rounded-card border border-border-default bg-bg-card p-4">
          <p className="text-label font-semibold text-brand-cyan">{visual.who}</p>
          <p className="mt-1 text-control-md text-text-primary">{visual.text}</p>
        </blockquote>
      );
  }
}
