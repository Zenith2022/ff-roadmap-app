import { Initiative, Swimlane } from "@/types/roadmap";
import { TimelineHeader } from "./TimelineHeader";
import { SwimlaneRow } from "./SwimlaneRow";
import { Card } from "@/components/ui/card";
import { useEffect, useRef } from "react";

interface RoadmapTimelineProps {
  initiatives: Initiative[];
  swimlanes: Swimlane[];
  onInitiativeClick: (initiative: Initiative) => void;
  onEditSwimlane: (swimlane: Swimlane) => void;
  onInitiativeDrop: (initiativeId: string, newStartDate: Date, newSwimlaneId: string) => void;
}

export const RoadmapTimeline = ({
  initiatives,
  swimlanes,
  onInitiativeClick,
  onEditSwimlane,
  onInitiativeDrop,
}: RoadmapTimelineProps) => {
  const monthWidth = 100;
  const monthsToShow = 36; // 12 months past + 24 months forward
  const currentYear = new Date().getUTCFullYear();
  const currentMonth = new Date().getUTCMonth();
  const startMonth = new Date(Date.UTC(currentYear - 1, currentMonth, 1)); // 12 months before current month
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to current month on initial load
    if (scrollContainerRef.current) {
      const monthsFromStart = 12; // We start 12 months in the past, so scroll to month 12
      const scrollPosition = (monthsFromStart * monthWidth) - 264; // Subtract swimlane label width
      scrollContainerRef.current.scrollLeft = scrollPosition;
    }
  }, []);

  return (
    <Card className="overflow-hidden">
      <div ref={scrollContainerRef} className="overflow-x-auto">
        <div style={{ minWidth: `${320 + (monthsToShow * monthWidth)}px` }}>
          <TimelineHeader
            startMonth={startMonth}
            monthsToShow={monthsToShow}
            monthWidth={monthWidth}
          />
          {swimlanes.map((swimlane) => (
            <SwimlaneRow
              key={swimlane.id}
              swimlaneName={swimlane.name}
              swimlaneId={swimlane.id}
              logoUrl={swimlane.logoUrl}
              logoSize={swimlane.logoSize}
              initiatives={initiatives.filter((i) => i.swimlane === swimlane.id)}
              startMonth={startMonth}
              monthsToShow={monthsToShow}
              monthWidth={monthWidth}
              onInitiativeClick={onInitiativeClick}
              onEditSwimlane={() => onEditSwimlane(swimlane)}
              onInitiativeDrop={onInitiativeDrop}
            />
          ))}
        </div>
      </div>
    </Card>
  );
};
