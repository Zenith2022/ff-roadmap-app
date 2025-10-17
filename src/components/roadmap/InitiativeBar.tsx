import { Initiative } from "@/types/roadmap";
import { Card } from "@/components/ui/card";
import { User, Circle, icons } from "lucide-react";
import { cn } from "@/lib/utils";

interface InitiativeBarProps {
  initiative: Initiative & { ragStatus?: "red" | "amber" | "green"; projectNumber?: string };
  startMonth: Date;
  monthWidth: number;
  onClick: () => void;
  row: number;
}

export const InitiativeBar = ({ initiative, startMonth, monthWidth, onClick, row }: InitiativeBarProps) => {
  const getPosition = () => {
    const initiativeYear = initiative.startDate.getUTCFullYear();
    const initiativeMonth = initiative.startDate.getUTCMonth();
    const initiativeDay = initiative.startDate.getUTCDate();
    const startYear = startMonth.getUTCFullYear();
    const startMonthValue = startMonth.getUTCMonth();
    
    const monthsDiff = (initiativeYear - startYear) * 12 + (initiativeMonth - startMonthValue);
    
    // Add offset for mid-month positioning (day 15 = 0.5 month offset)
    const dayOffset = initiativeDay >= 15 ? 0.5 : 0;
    
    return (monthsDiff + dayOffset) * monthWidth;
  };

  const getWidth = () => {
    const months = (initiative.endDate.getUTCFullYear() - initiative.startDate.getUTCFullYear()) * 12 + 
                   (initiative.endDate.getUTCMonth() - initiative.startDate.getUTCMonth()) + 1;
    return months * monthWidth;
  };

  const colorClasses = {
    amber: "bg-roadmap-amber text-roadmap-amber-foreground border-roadmap-amber",
    blue: "bg-roadmap-blue text-roadmap-blue-foreground border-roadmap-blue",
    green: "bg-roadmap-green text-roadmap-green-foreground border-roadmap-green",
    purple: "bg-roadmap-purple text-roadmap-purple-foreground border-roadmap-purple",
    red: "bg-roadmap-red text-roadmap-red-foreground border-roadmap-red",
    pink: "bg-roadmap-pink text-roadmap-pink-foreground border-roadmap-pink",
    orange: "bg-roadmap-orange text-roadmap-orange-foreground border-roadmap-orange",
    teal: "bg-roadmap-teal text-roadmap-teal-foreground border-roadmap-teal",
    indigo: "bg-roadmap-indigo text-roadmap-indigo-foreground border-roadmap-indigo",
    cyan: "bg-roadmap-cyan text-roadmap-cyan-foreground border-roadmap-cyan",
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("initiativeId", initiative.id);
  };

  const ragStatusColors = {
    red: "fill-red-500 text-red-500",
    amber: "fill-amber-500 text-amber-500",
    green: "fill-green-500 text-green-500",
  };

  return (
    <div
      className="absolute h-12 cursor-move transition-all hover:shadow-md"
      style={{
        left: `${getPosition()}px`,
        width: `${getWidth()}px`,
        top: `${8 + row * 56}px`,
      }}
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
    >
      <Card className={cn(
        "h-full px-3 py-2 border-l-4 flex items-center gap-2 overflow-hidden",
        colorClasses[initiative.color]
      )}>
        {initiative.icon && initiative.icon in icons ? (
          (() => {
            const IconComponent = icons[initiative.icon as keyof typeof icons];
            return <IconComponent className="h-3 w-3 flex-shrink-0" />;
          })()
        ) : (
          <User className="h-3 w-3 flex-shrink-0" />
        )}
        <span className="text-sm font-medium truncate">{initiative.name}</span>
        {initiative.ragStatus && (
          <Circle className={cn("h-4 w-4 flex-shrink-0 ml-auto", ragStatusColors[initiative.ragStatus])} />
        )}
      </Card>
    </div>
  );
};
