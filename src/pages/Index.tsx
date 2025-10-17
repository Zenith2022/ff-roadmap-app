import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Download, LogOut, Share2, Globe } from "lucide-react";
import { Initiative, Swimlane, SubInitiative } from "@/types/roadmap";
import logo from "@/assets/first-focus-logo.png";
import { RoadmapTimeline } from "@/components/roadmap/RoadmapTimeline";
import { InitiativeDialog } from "@/components/roadmap/InitiativeDialog";
import { SwimlaneDialog } from "@/components/roadmap/SwimlaneDialog";
import { SubRoadmapDialog } from "@/components/roadmap/SubRoadmapDialog";
import { AuthForm } from "@/components/auth/AuthForm";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  useSwimlanes,
  useInitiatives,
  useSubInitiatives,
  useSaveSwimlane,
  useDeleteSwimlane,
  useSaveInitiative,
  useDeleteInitiative,
  useSaveSubInitiative,
  useDeleteSubInitiative,
} from "@/hooks/useRoadmapData";
import { useRoadmap, useUpdateRoadmap } from "@/hooks/useRoadmap";

const Index = () => {
  const [user, setUser] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subRoadmapOpen, setSubRoadmapOpen] = useState(false);
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [swimlaneDialogOpen, setSwimlaneDialogOpen] = useState(false);
  const [selectedSwimlane, setSelectedSwimlane] = useState<Swimlane | null>(null);
  const [title, setTitle] = useState("Strategic Roadmap");
  const [subtext, setSubtext] = useState("Business goals and initiatives");
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingSubtext, setEditingSubtext] = useState(false);

  const { data: roadmap } = useRoadmap();
  const updateRoadmap = useUpdateRoadmap();
  const { data: swimlanes = [], isLoading: swimlanesLoading } = useSwimlanes();
  const { data: initiatives = [], isLoading: initiativesLoading } = useInitiatives();
  const { data: subInitiatives = [], isLoading: subInitiativesLoading } = useSubInitiatives();

  const saveSwimlane = useSaveSwimlane();
  const deleteSwimlane = useDeleteSwimlane();
  const saveInitiative = useSaveInitiative();
  const deleteInitiative = useDeleteInitiative();
  const saveSubInitiative = useSaveSubInitiative();
  const deleteSubInitiative = useDeleteSubInitiative();

  // Load roadmap data when it becomes available
  useEffect(() => {
    if (roadmap) {
      setTitle(roadmap.title);
      setSubtext(roadmap.subtext);
    }
  }, [roadmap]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!user) {
    return <AuthForm />;
  }

  const isLoading = swimlanesLoading || initiativesLoading || subInitiativesLoading;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
  };

  const handleAddSwimlane = () => {
    setSelectedSwimlane(null);
    setSwimlaneDialogOpen(true);
  };

  const handleAddInitiative = () => {
    setSelectedInitiative(null);
    setDialogOpen(true);
  };

  const handleEditInitiative = (initiative: Initiative) => {
    setSelectedInitiative(initiative);
    setDialogOpen(true);
  };

  const handleViewSubInitiatives = (initiative: Initiative) => {
    setSelectedInitiative(initiative);
    setSubRoadmapOpen(true);
  };

  const handleSaveInitiative = (data: Omit<Initiative, "id"> | Initiative) => {
    saveInitiative.mutate(data);
  };

  const handleDeleteInitiative = () => {
    if (selectedInitiative) {
      deleteInitiative.mutate(selectedInitiative.id);
      setDialogOpen(false);
    }
  };

  const handleSaveSubInitiative = (data: Omit<SubInitiative, "id"> | SubInitiative) => {
    saveSubInitiative.mutate(data);
  };

  const handleDeleteSubInitiative = (id: string) => {
    deleteSubInitiative.mutate(id);
  };

  const handleEditSwimlane = (swimlane: Swimlane) => {
    setSelectedSwimlane(swimlane);
    setSwimlaneDialogOpen(true);
  };

  const handleSaveSwimlane = (data: Omit<Swimlane, "id"> | Swimlane) => {
    saveSwimlane.mutate(data);
  };

  const handleDeleteSwimlane = () => {
    if (selectedSwimlane) {
      deleteSwimlane.mutate(selectedSwimlane.id);
      setSwimlaneDialogOpen(false);
    }
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon!");
  };

  const handleTitleBlur = () => {
    setEditingTitle(false);
    if (roadmap && title !== roadmap.title) {
      updateRoadmap.mutate({ title });
    }
  };

  const handleSubtextBlur = () => {
    setEditingSubtext(false);
    if (roadmap && subtext !== roadmap.subtext) {
      updateRoadmap.mutate({ subtext });
    }
  };

  const handleTogglePublish = () => {
    console.log("Toggle publish clicked, current roadmap:", roadmap);
    if (roadmap) {
      console.log("Publishing roadmap, current published state:", roadmap.published);
      updateRoadmap.mutate({ published: !roadmap.published });
      toast.success(roadmap.published ? "Roadmap unpublished" : "Roadmap published");
    } else {
      console.error("No roadmap found to publish");
      toast.error("Unable to publish roadmap. Please refresh the page.");
    }
  };

  const handleShare = () => {
    if (user) {
      const link = `${window.location.origin}/roadmap/${user.id}`;
      navigator.clipboard.writeText(link);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleInitiativeDrop = (initiativeId: string, newStartDate: Date, newSwimlaneId: string) => {
    const initiative = initiatives.find((i) => i.id === initiativeId);
    if (!initiative) return;

    const duration = (initiative.endDate.getFullYear() - initiative.startDate.getFullYear()) * 12 +
                    (initiative.endDate.getMonth() - initiative.startDate.getMonth());
    const newEndDate = new Date(
      newStartDate.getFullYear(),
      newStartDate.getMonth() + duration,
      new Date(initiative.endDate.getFullYear(), initiative.endDate.getMonth() + 1, 0).getDate(),
      0,
      0,
      0,
      0
    );

    saveInitiative.mutate({
      ...initiative,
      startDate: newStartDate,
      endDate: newEndDate,
      swimlane: newSwimlaneId,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-header">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img src={logo} alt="First Focus" className="h-10" />
              <div>
              {editingTitle ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleBlur}
                  autoFocus
                  className="text-2xl font-bold text-white bg-transparent border-b border-white/30 focus:outline-none focus:border-primary"
                />
              ) : (
                <h1 
                  className="text-2xl font-bold text-white cursor-pointer hover:opacity-70"
                  onClick={() => setEditingTitle(true)}
                >
                  {title}
                </h1>
              )}
              {editingSubtext ? (
                <input
                  type="text"
                  value={subtext}
                  onChange={(e) => setSubtext(e.target.value)}
                  onBlur={handleSubtextBlur}
                  autoFocus
                  className="text-sm text-white/70 mt-1 bg-transparent border-b border-white/30 focus:outline-none focus:border-primary"
                />
              ) : (
                <p 
                  className="text-sm text-white/70 mt-1 cursor-pointer hover:opacity-70"
                  onClick={() => setEditingSubtext(true)}
                >
                  {subtext}
                </p>
              )}
              </div>
            </div>
            <div className="flex gap-3">
              {roadmap?.published && (
                <Button variant="outline" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              )}
              <Button 
                variant={roadmap?.published ? "default" : "outline"} 
                onClick={handleTogglePublish}
              >
                <Globe className="h-4 w-4 mr-2" />
                {roadmap?.published ? "Published" : "Publish"}
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" onClick={handleAddSwimlane}>
                <Plus className="h-4 w-4 mr-2" />
                Add Swimlane
              </Button>
              <Button onClick={handleAddInitiative}>
                <Plus className="h-4 w-4 mr-2" />
                Add Initiative
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground">Loading roadmap...</p>
          </div>
        ) : (
          <RoadmapTimeline
            initiatives={initiatives}
            swimlanes={swimlanes}
            onInitiativeClick={handleViewSubInitiatives}
            onEditSwimlane={handleEditSwimlane}
            onInitiativeDrop={handleInitiativeDrop}
          />
        )}
      </main>

      <InitiativeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSaveInitiative}
        onDelete={selectedInitiative ? handleDeleteInitiative : undefined}
        initiative={selectedInitiative}
        swimlanes={swimlanes}
      />

      <SwimlaneDialog
        open={swimlaneDialogOpen}
        onOpenChange={setSwimlaneDialogOpen}
        onSave={handleSaveSwimlane}
        onDelete={selectedSwimlane ? handleDeleteSwimlane : undefined}
        swimlane={selectedSwimlane}
      />

      {selectedInitiative && (
        <SubRoadmapDialog
          open={subRoadmapOpen}
          onOpenChange={setSubRoadmapOpen}
          initiative={selectedInitiative}
          subInitiatives={subInitiatives.filter(
            (si) => si.parentInitiativeId === selectedInitiative.id
          )}
          onSaveSubInitiative={handleSaveSubInitiative}
          onDeleteSubInitiative={handleDeleteSubInitiative}
          onEditInitiative={handleEditInitiative}
        />
      )}
    </div>
  );
};

export default Index;
