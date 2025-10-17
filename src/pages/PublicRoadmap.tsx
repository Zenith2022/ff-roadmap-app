import { useParams, useNavigate } from "react-router-dom";
import { usePublishedRoadmap } from "@/hooks/useRoadmap";
import { useSwimlanes, useInitiatives, useSubInitiatives } from "@/hooks/useRoadmapData";
import { RoadmapTimeline } from "@/components/roadmap/RoadmapTimeline";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";

const PublicRoadmap = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const { data: roadmap, isLoading: roadmapLoading } = usePublishedRoadmap(userId!);
  const { data: swimlanes = [], isLoading: swimlanesLoading } = useSwimlanes();
  const { data: initiatives = [], isLoading: initiativesLoading } = useInitiatives();
  const { data: subInitiatives = [] } = useSubInitiatives();

  const isLoading = roadmapLoading || swimlanesLoading || initiativesLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading roadmap...</p>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-xl font-semibold mb-2">Roadmap Not Found</h2>
          <p className="text-muted-foreground mb-4">
            This roadmap is not published or does not exist.
          </p>
          <Button onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  // Filter to only show data from this user
  const userSwimlanes = swimlanes.filter(s => s.id.startsWith(userId));
  const userInitiatives = initiatives.filter(i => i.swimlane.startsWith(userId));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{roadmap.title}</h1>
              <p className="text-sm text-muted-foreground mt-1">{roadmap.subtext}</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <RoadmapTimeline
          initiatives={userInitiatives}
          swimlanes={userSwimlanes}
          onInitiativeClick={() => {}} // Read-only, no editing
          onEditSwimlane={() => {}} // Read-only, no editing
          onInitiativeDrop={() => {}} // Read-only, no drag-drop
        />
      </main>
    </div>
  );
};

export default PublicRoadmap;
