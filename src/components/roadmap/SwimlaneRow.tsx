import { Initiative } from "@/types/roadmap";
import { InitiativeBar } from "./InitiativeBar";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";

interface SwimlaneRowProps {
  swimlaneName: string;
  swimlaneId: string;
  logoUrl?: string;
  logoSize?: "small" | "medium" | "large";
  initiatives: Initiative[];
  startMonth: Date;
  monthsToShow: number;
  monthWidth: number;
  onInitiativeClick: (initiative: Initiative) => void;
  onEditSwimlane: () => void;
  onInitiativeDrop: (initiativeId: string, newStartDate: Date, newSwimlaneId: string) => void;
}

export const SwimlaneRow = ({
  swimlaneName,
  swimlaneId,
  logoUrl,
  logoSize = "medium",
  initiatives,
  startMonth,
  monthsToShow,
  monthWidth,
  onInitiativeClick,
  onEditSwimlane,
  onInitiativeDrop,
}: SwimlaneRowProps) => {
  const logoSizeMap = {
    small: "h-8 w-8",
    medium: "h-12 w-12",
    large: "h-16 w-16",
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const initiativeId = e.dataTransfer.getData("initiativeId");
    if (!initiativeId) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    
    // Don't allow drops if position is negative
    if (offsetX < 0) return;
    
    // Calculate which month and position within that month
    const totalMonthOffset = offsetX / monthWidth;
    const monthsFromStart = Math.floor(totalMonthOffset);
    const positionInMonth = totalMonthOffset - monthsFromStart;
    
    // Snap to either start (1st) or middle (15th) of month
    const day = positionInMonth < 0.5 ? 1 : 15;
    
    const newStartDate = new Date(
      Date.UTC(
        startMonth.getUTCFullYear(),
        startMonth.getUTCMonth() + monthsFromStart,
        day
      )
    );

    onInitiativeDrop(initiativeId, newStartDate, swimlaneId);
  };

  // Calculate stacking for overlapping initiatives
  const calculateStacking = () => {
    const sorted = [...initiatives].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const rows: Initiative[][] = [];
    
    sorted.forEach(initiative => {
      let placed = false;
      for (let i = 0; i < rows.length; i++) {
        const rowInitiatives = rows[i];
        const hasOverlap = rowInitiatives.some(existing => 
          initiative.startDate < existing.endDate && initiative.endDate > existing.startDate
        );
        if (!hasOverlap) {
          rows[i].push(initiative);
          placed = true;
          break;
        }
      }
      if (!placed) {
        rows.push([initiative]);
      }
    });
    
    const initiativeRows = new Map<string, number>();
    rows.forEach((row, rowIndex) => {
      row.forEach(initiative => {
        initiativeRows.set(initiative.id, rowIndex);
      });
    });
    
    return { initiativeRows, totalRows: rows.length };
  };

  const { initiativeRows, totalRows } = calculateStacking();
  const swimlaneHeight = Math.max(80, totalRows * 56 + 24);
  return (
    <div className="border-b border-swimlane-border">
      <div className="flex">
        <div className="min-w-64 max-w-md p-4 border-r border-swimlane-border flex items-center justify-between group shrink-0 sticky left-0 z-10 bg-background">
          <div className="flex items-center gap-3">
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt={`${swimlaneName} logo`}
                className={`object-contain ${logoSizeMap[logoSize]}`}
              />
            )}
            <h3 className="font-semibold text-foreground break-words">{swimlaneName}</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={onEditSwimlane}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
        <div 
          className="relative overflow-hidden" 
          style={{ 
            minHeight: `${swimlaneHeight}px`,
            width: `${monthsToShow * monthWidth}px`
          }}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div className="absolute inset-0 flex">
            {Array.from({ length: monthsToShow }).map((_, i) => (
              <div
                key={i}
                className="border-r border-timeline-grid"
                style={{ width: `${monthWidth}px` }}
              />
            ))}
          </div>
          {initiatives.map((initiative) => (
            <InitiativeBar
              key={initiative.id}
              initiative={initiative}
              startMonth={startMonth}
              monthWidth={monthWidth}
              onClick={() => onInitiativeClick(initiative)}
              row={initiativeRows.get(initiative.id) || 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
