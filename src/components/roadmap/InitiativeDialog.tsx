import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Initiative, InitiativeColor, Swimlane } from "@/types/roadmap";
import { 
  Rocket, Target, Zap, TrendingUp, Award, CheckCircle2,
  Star, Sparkles, Crown, Trophy, Flag, Shield,
  Database, Server, Cloud, Code, Settings, Briefcase
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface InitiativeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (initiative: Omit<Initiative, "id"> | Initiative) => void;
  onDelete?: () => void;
  initiative?: Initiative | null;
  swimlanes: Swimlane[];
}

export const InitiativeDialog = ({
  open,
  onOpenChange,
  onSave,
  onDelete,
  initiative,
  swimlanes,
}: InitiativeDialogProps) => {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [swimlane, setSwimlane] = useState("");
  const [color, setColor] = useState<InitiativeColor>("amber");
  const [projectNumber, setProjectNumber] = useState("");
  const [ragStatus, setRagStatus] = useState<"red" | "amber" | "green">("green");
  const [notes, setNotes] = useState("");
  const [icon, setIcon] = useState<string>("");
  
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Rocket, Target, Zap, TrendingUp, Award, CheckCircle2,
    Star, Sparkles, Crown, Trophy, Flag, Shield,
    Database, Server, Cloud, Code, Settings, Briefcase
  };
  
  const popularIcons = Object.keys(iconMap);

  useEffect(() => {
    if (initiative) {
      setName(initiative.name);
      setOwner(initiative.owner);
      // Format dates without timezone conversion
      const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      setStartDate(formatDate(initiative.startDate));
      setEndDate(formatDate(initiative.endDate));
      setSwimlane(initiative.swimlane);
      setColor(initiative.color);
      setProjectNumber(initiative.projectNumber);
      setRagStatus(initiative.ragStatus);
      setNotes(initiative.notes || "");
      setIcon(initiative.icon || "");
    } else {
      setName("");
      setOwner("");
      setStartDate("");
      setEndDate("");
      setSwimlane(swimlanes[0]?.id || "");
      setColor("amber");
      setProjectNumber("");
      setRagStatus("green");
      setNotes("");
      setIcon("");
    }
  }, [initiative, swimlanes, open]);

  const handleSave = () => {
    // Parse dates in local timezone and normalize to midnight
    const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
    const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
    
    const data = {
      name,
      owner,
      startDate: new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0),
      endDate: new Date(endYear, endMonth - 1, endDay, 0, 0, 0, 0),
      swimlane,
      color,
      projectNumber,
      ragStatus,
      notes,
      icon,
    };

    if (initiative) {
      onSave({ ...data, id: initiative.id });
    } else {
      onSave(data);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{initiative ? "Edit Initiative" : "Add Initiative"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Initiative Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter initiative name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="owner">Owner</Label>
            <Input
              id="owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Enter owner name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="swimlane">Swimlane</Label>
            <Select value={swimlane} onValueChange={setSwimlane}>
              <SelectTrigger>
                <SelectValue placeholder="Select swimlane" />
              </SelectTrigger>
              <SelectContent>
                {swimlanes.map((sl) => (
                  <SelectItem key={sl.id} value={sl.id}>
                    {sl.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="icon">Icon</Label>
            <Select value={icon} onValueChange={setIcon}>
              <SelectTrigger>
                <SelectValue placeholder="Select an icon (optional)" />
              </SelectTrigger>
              <SelectContent>
                <ScrollArea className="h-72">
                  {popularIcons.map((iconName) => {
                    const IconComponent = iconMap[iconName];
                    return (
                      <SelectItem key={iconName} value={iconName}>
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4" />
                          <span>{iconName}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </ScrollArea>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="color">Color</Label>
            <Select value={color} onValueChange={(v) => setColor(v as InitiativeColor)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="amber">Amber</SelectItem>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="purple">Purple</SelectItem>
                <SelectItem value="red">Red</SelectItem>
                <SelectItem value="pink">Pink</SelectItem>
                <SelectItem value="orange">Orange</SelectItem>
                <SelectItem value="teal">Teal</SelectItem>
                <SelectItem value="indigo">Indigo</SelectItem>
                <SelectItem value="cyan">Cyan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="projectNumber">Project Number</Label>
            <Input
              id="projectNumber"
              value={projectNumber}
              onChange={(e) => setProjectNumber(e.target.value)}
              placeholder="Enter project number"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ragStatus">RAG Status</Label>
            <Select value={ragStatus} onValueChange={(v) => setRagStatus(v as "red" | "amber" | "green")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="amber">Amber</SelectItem>
                <SelectItem value="red">Red</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes or description for this initiative"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          {initiative && onDelete && (
            <Button variant="destructive" onClick={onDelete}>
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
