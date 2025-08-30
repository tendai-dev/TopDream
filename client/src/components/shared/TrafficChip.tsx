import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface TrafficChipProps {
  value: string | number;
  band: "Green" | "Amber" | "Red" | "Grey";
  unit?: string;
  className?: string;
}

export function TrafficChip({ value, band, unit, className }: TrafficChipProps) {
  const getBandStyles = (band: string) => {
    switch (band) {
      case "Green":
        return "health-green border-green-200";
      case "Amber":
        return "health-amber border-amber-200";
      case "Red":
        return "health-red border-red-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "px-2 py-1 text-xs font-medium rounded-full border",
        getBandStyles(band),
        className
      )}
      data-testid={`chip-${band.toLowerCase()}`}
    >
      {value}{unit && ` ${unit}`}
    </Badge>
  );
}
