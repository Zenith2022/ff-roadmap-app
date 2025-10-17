import { Initiative, SubInitiative } from "@/types/roadmap";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, Edit } from "lucide-react";
import { Card } from "@/components/ui/card";
import { InitiativeBar } from "./InitiativeBar";
import { useState } from "react";
import { SubInitiativeDialog } from "./SubInitiativeDialog";

interface SubRoadmapDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initiative: Initiative;
  subInitiatives: SubInitiative[];
  onSaveSubInitiative: (subInitiative: Omit<SubInitiative, "id"> | SubInitiative) => void;
  onDeleteSubInitiative: (id: string) => void;
  onEditInitiative: (initiative: Initiative) => void;
}

export const SubRoadmapDialog = ({
  open,
  onOpenChange,
  initiative,
  subInitiatives,
  onSaveSubInitiative,
  onDeleteSubInitiative,
  onEditInitiative,
}: SubRoadmapDialogProps) => {
  const [subDialogOpen, setSubDialogOpen] = useState(false);
  const [selectedSubInitiative, setSelectedSubInitiative] = useState<SubInitiative | undefined>();

  const monthWidth = 60; // Smaller width to zoom out the view
  // Show the full initiative duration
  const startMonth = new Date(Date.UTC(
    initiative.startDate.getUTCFullYear(),
    initiative.startDate.getUTCMonth(),
    1
  ));
  const endMonth = new Date(Date.UTC(
    initiative.endDate.getUTCFullYear(),
    initiative.endDate.getUTCMonth(),
    1
  ));
  const monthsToShow = (endMonth.getUTCFullYear() - startMonth.getUTCFullYear()) * 12 + 
                       (endMonth.getUTCMonth() - startMonth.getUTCMonth()) + 1;

  const handleAddSubInitiative = () => {
    setSelectedSubInitiative(undefined);
    setSubDialogOpen(true);
  };

  const handleEditSubInitiative = (subInitiative: SubInitiative) => {
    setSelectedSubInitiative(subInitiative);
    setSubDialogOpen(true);
  };

  const handleDeleteSubInitiative = () => {
    if (selectedSubInitiative) {
      onDeleteSubInitiative(selectedSubInitiative.id);
      setSubDialogOpen(false);
    }
  };

  // Calculate stacking for overlapping sub-initiatives
  const calculateStacking = () => {
    const sorted = [...subInitiatives].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const rows: SubInitiative[][] = [];
    
    sorted.forEach(subInit => {
      let placed = false;
      for (let i = 0; i < rows.length; i++) {
        const rowItems = rows[i];
        const hasOverlap = rowItems.some(existing => 
          subInit.startDate < existing.endDate && subInit.endDate > existing.startDate
        );
        if (!hasOverlap) {
          rows[i].push(subInit);
          placed = true;
          break;
        }
      }
      if (!placed) {
        rows.push([subInit]);
      }
    });
    
    const itemRows = new Map<string, number>();
    rows.forEach((row, rowIndex) => {
      row.forEach(item => {
        itemRows.set(item.id, rowIndex);
      });
    });
    
    return { itemRows, totalRows: rows.length };
  };

  const { itemRows, totalRows } = calculateStacking();
  const timelineHeight = Math.max(120, totalRows * 56 + 24);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl">{initiative.name} - Sub Items</DialogTitle>
              <div className="flex gap-2">
                <Button onClick={() => onEditInitiative(initiative)} variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Initiative
                </Button>
                <Button onClick={handleAddSubInitiative} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Sub-Item
                </Button>
              </div>
            </div>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                {/* Timeline Header */}
                <div className="flex border-b bg-muted/50">
                  <div className="w-40 flex-shrink-0 px-4 py-2 font-medium">
                    Sub Items
                  </div>
                  <div className="flex">
                    {Array.from({ length: monthsToShow }).map((_, i) => {
                      const monthDate = new Date(Date.UTC(
                        startMonth.getUTCFullYear(),
                        startMonth.getUTCMonth() + i,
                        1
                      ));
                      return (
                        <div
                          key={i}
                          className="border-l text-center py-2 text-sm"
                          style={{ width: `${monthWidth}px` }}
                        >
                          {monthDate.toLocaleDateString("en-US", {
                            month: "short",
                            year: "2-digit",
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Timeline Content */}
                <div className="flex">
                  <div className="w-40 flex-shrink-0 px-4 py-4 border-r bg-muted/20">
                    <span className="text-sm text-muted-foreground">
                      {subInitiatives.length} items
                    </span>
                  </div>
                  <div className="flex-1 relative" style={{ minHeight: `${timelineHeight}px` }}>
                    <div className="absolute inset-0 flex">
                      {Array.from({ length: monthsToShow }).map((_, i) => (
                        <div
                          key={i}
                          className="border-l"
                          style={{ width: `${monthWidth}px` }}
                        />
                      ))}
                    </div>
                    {subInitiatives.map((subInit) => (
                      <InitiativeBar
                        key={subInit.id}
                        initiative={{
                          ...subInit,
                          swimlane: initiative.swimlane,
                        }}
                        startMonth={startMonth}
                        monthWidth={monthWidth}
                        onClick={() => handleEditSubInitiative(subInit)}
                        row={itemRows.get(subInit.id) || 0}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      <SubInitiativeDialog
        open={subDialogOpen}
        onOpenChange={setSubDialogOpen}
        onSave={onSaveSubInitiative}
        onDelete={selectedSubInitiative ? handleDeleteSubInitiative : undefined}
        subInitiative={selectedSubInitiative}
        parentInitiativeId={initiative.id}
        parentStartDate={initiative.startDate}
        parentEndDate={initiative.endDate}
      />
    </>
  );
};
