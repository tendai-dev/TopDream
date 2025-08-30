import { TrafficChip } from "./TrafficChip";
import { getHealthBand, getHealthAdvice } from "./HealthCalculations";

interface ResultCellProps {
  label: string;
  value: number;
  unit: string;
  metricKey: string;
  thresholds?: any;
  showAdvice?: boolean;
}

export function ResultCell({ label, value, unit, metricKey, thresholds, showAdvice = false }: ResultCellProps) {
  const band = getHealthBand(value, metricKey, thresholds);
  const advice = getHealthAdvice(band, metricKey);

  return (
    <div className="flex justify-between items-start py-3 border-b border-border last:border-b-0" data-testid={`result-cell-${metricKey}`}>
      <div className="flex-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {showAdvice && (
          <p className="text-xs text-muted-foreground mt-1">{advice}</p>
        )}
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-foreground" data-testid={`result-value-${metricKey}`}>
          {value.toFixed(1)} {unit}
        </span>
        <TrafficChip value={band} band={band} />
      </div>
    </div>
  );
}
