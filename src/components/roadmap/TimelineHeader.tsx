import { Card } from "@/components/ui/card";

interface TimelineHeaderProps {
  startMonth: Date;
  monthsToShow: number;
  monthWidth: number;
}

export const TimelineHeader = ({ startMonth, monthsToShow, monthWidth }: TimelineHeaderProps) => {
  const months = [];
  let currentQuarter = "";
  
  for (let i = 0; i < monthsToShow; i++) {
    const date = new Date(Date.UTC(
      startMonth.getUTCFullYear(),
      startMonth.getUTCMonth() + i,
      1
    ));
    const month = date.toLocaleString('default', { month: 'short' });
    const quarter = `FY${String(date.getUTCFullYear()).slice(2)} Q${Math.floor(date.getUTCMonth() / 3) + 1}`;
    
    if (quarter !== currentQuarter) {
      currentQuarter = quarter;
    }
    
    months.push({ month, quarter, date, showQuarter: date.getUTCMonth() % 3 === 0 });
  }

  return (
    <div className="sticky top-0 z-10 bg-timeline-header border-b border-timeline-grid">
      <div className="flex">
        <div className="min-w-64 max-w-md p-4 border-r border-swimlane-border shrink-0 sticky left-0 z-20 bg-timeline-header">
          <div className="text-lg font-bold text-foreground">Initiative</div>
        </div>
        <div className="flex" style={{ width: `${monthsToShow * monthWidth}px` }}>
          {months.map((m, i) => (
            <div
              key={i}
              className="border-r border-timeline-grid shrink-0"
              style={{ width: `${monthWidth}px` }}
            >
              {m.showQuarter && (
                <div className="px-3 py-2 text-xs font-semibold text-muted-foreground border-b border-timeline-grid">
                  {m.quarter}
                </div>
              )}
              <div className="px-3 py-2 text-sm font-medium text-foreground">
                {m.month}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
