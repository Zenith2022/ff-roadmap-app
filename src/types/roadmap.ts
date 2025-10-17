export type InitiativeColor = "amber" | "blue" | "green" | "purple" | "red" | "pink" | "orange" | "teal" | "indigo" | "cyan";

export interface Initiative {
  id: string;
  name: string;
  owner: string;
  startDate: Date;
  endDate: Date;
  swimlane: string;
  color: InitiativeColor;
  projectNumber: string;
  ragStatus: "red" | "amber" | "green";
  notes?: string;
  icon?: string;
}

export interface SubInitiative {
  id: string;
  name: string;
  owner: string;
  startDate: Date;
  endDate: Date;
  parentInitiativeId: string;
  color: InitiativeColor;
  projectNumber: string;
  ragStatus: "red" | "amber" | "green";
  notes?: string;
  icon?: string;
}

export interface Swimlane {
  id: string;
  name: string;
  logoUrl?: string;
  logoSize?: "small" | "medium" | "large";
}
