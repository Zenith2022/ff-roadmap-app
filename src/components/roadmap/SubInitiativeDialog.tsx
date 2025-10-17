import { SubInitiative, InitiativeColor } from "@/types/roadmap";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { 
  Rocket, Target, Zap, TrendingUp, Award, CheckCircle2,
  Star, Sparkles, Crown, Trophy, Flag, Shield,
  Database, Server, Cloud, Code, Settings, Briefcase
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SubInitiativeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (subInitiative: Omit<SubInitiative, "id"> | SubInitiative) => void;
  onDelete?: () => void;
  subInitiative?: SubInitiative;
  parentInitiativeId: string;
  parentStartDate: Date;
  parentEndDate: Date;
}

export const SubInitiativeDialog = ({
  open,
  onOpenChange,
  onSave,
  onDelete,
  subInitiative,
  parentInitiativeId,
  parentStartDate,
  parentEndDate,
}: SubInitiativeDialogProps) => {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [color, setColor] = useState<InitiativeColor>("blue");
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
    // Format dates without timezone conversion
    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    if (subInitiative) {
      setName(subInitiative.name);
      setOwner(subInitiative.owner);
      setStartDate(formatDate(subInitiative.startDate));
      setEndDate(formatDate(subInitiative.endDate));
      setColor(subInitiative.color);
      setProjectNumber(subInitiative.projectNumber);
      setRagStatus(subInitiative.ragStatus);
      setNotes(subInitiative.notes || "");
      setIcon(subInitiative.icon || "");
    } else {
      setName("");
      setOwner("");
      setStartDate(formatDate(parentStartDate));
      setEndDate(formatDate(parentEndDate));
      setColor("blue");
      setProjectNumber("");
      setRagStatus("green");
      setNotes("");
      setIcon("");
    }
  }, [subInitiative, parentStartDate, parentEndDate]);

  const handleSave = () => {
    // Parse dates in local timezone and normalize to midnight
    const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
    const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
    
    const data = {
      ...(subInitiative ? { id: subInitiative.id } : {}),
      name,
      owner,
      startDate: new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0),
      endDate: new Date(endYear, endMonth - 1, endDay, 0, 0, 0, 0),
      parentInitiativeId,
      color,
      projectNumber,
      ragStatus,
      notes,
      icon,
    };
    onSave(data as any);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {subInitiative ? "Edit Sub-Item" : "Add Sub-Item"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sub-item name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="owner">Owner</Label>
            <Input
              id="owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={parentStartDate.toISOString().split("T")[0]}
              max={parentEndDate.toISOString().split("T")[0]}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              max={parentEndDate.toISOString().split("T")[0]}
            />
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
            <Select value={color} onValueChange={(value) => setColor(value as InitiativeColor)}>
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
              placeholder="Project number"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ragStatus">RAG Status</Label>
            <Select value={ragStatus} onValueChange={(value) => setRagStatus(value as "red" | "amber" | "green")}>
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
              placeholder="Add notes or description for this sub-item"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          {subInitiative && (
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
