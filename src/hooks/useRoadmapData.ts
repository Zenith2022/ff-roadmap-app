import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Initiative, Swimlane, SubInitiative } from "@/types/roadmap";
import { toast } from "sonner";

// Fetch swimlanes
export const useSwimlanes = () => {
  return useQuery({
    queryKey: ["swimlanes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("swimlanes")
        .select("*")
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      
      return data.map((s) => ({
        id: s.id,
        name: s.name,
        logoUrl: s.logo_url,
        logoSize: s.logo_size,
      })) as Swimlane[];
    },
  });
};

// Fetch initiatives
export const useInitiatives = () => {
  return useQuery({
    queryKey: ["initiatives"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("initiatives")
        .select("*")
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      
      return data.map((i) => ({
        id: i.id,
        name: i.name,
        owner: i.owner,
        startDate: new Date(i.start_date),
        endDate: new Date(i.end_date),
        swimlane: i.swimlane_id || "",
        color: i.color,
        projectNumber: i.project_number,
        ragStatus: i.rag_status,
        notes: i.notes,
        icon: i.icon,
      })) as Initiative[];
    },
  });
};

// Fetch sub-initiatives
export const useSubInitiatives = () => {
  return useQuery({
    queryKey: ["sub_initiatives"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sub_initiatives")
        .select("*")
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      
      return data.map((si) => ({
        id: si.id,
        name: si.name,
        owner: si.owner,
        startDate: new Date(si.start_date),
        endDate: new Date(si.end_date),
        parentInitiativeId: si.parent_initiative_id || "",
        color: si.color,
        projectNumber: si.project_number,
        ragStatus: si.rag_status,
        notes: si.notes,
        icon: si.icon,
      })) as SubInitiative[];
    },
  });
};

// Swimlane mutations
export const useSaveSwimlane = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<Swimlane, "id"> | Swimlane) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      if ("id" in data) {
        const { error } = await supabase
          .from("swimlanes")
          .update({ 
            name: data.name,
            logo_url: data.logoUrl,
            logo_size: data.logoSize,
          })
          .eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("swimlanes")
          .insert({ 
            name: data.name, 
            logo_url: data.logoUrl,
            logo_size: data.logoSize,
            user_id: user.id 
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["swimlanes"] });
      toast.success("Swimlane saved successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteSwimlane = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("swimlanes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["swimlanes"] });
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      toast.success("Swimlane deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};

// Initiative mutations
export const useSaveInitiative = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<Initiative, "id"> | Initiative) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const dbData = {
        name: data.name,
        owner: data.owner,
        start_date: data.startDate.toISOString().split("T")[0],
        end_date: data.endDate.toISOString().split("T")[0],
        swimlane_id: data.swimlane,
        color: data.color,
        project_number: data.projectNumber,
        rag_status: data.ragStatus,
        notes: data.notes,
        icon: data.icon,
        user_id: user.id,
      };
      
      if ("id" in data) {
        const { error } = await supabase
          .from("initiatives")
          .update(dbData)
          .eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("initiatives").insert(dbData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      toast.success("Initiative saved successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteInitiative = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("initiatives").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      queryClient.invalidateQueries({ queryKey: ["sub_initiatives"] });
      toast.success("Initiative deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};

// Sub-initiative mutations
export const useSaveSubInitiative = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: Omit<SubInitiative, "id"> | SubInitiative) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const dbData = {
        name: data.name,
        owner: data.owner,
        start_date: data.startDate.toISOString().split("T")[0],
        end_date: data.endDate.toISOString().split("T")[0],
        parent_initiative_id: data.parentInitiativeId,
        color: data.color,
        project_number: data.projectNumber,
        rag_status: data.ragStatus,
        notes: data.notes,
        icon: data.icon,
        user_id: user.id,
      };
      
      if ("id" in data) {
        const { error } = await supabase
          .from("sub_initiatives")
          .update(dbData)
          .eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("sub_initiatives").insert(dbData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sub_initiatives"] });
      toast.success("Sub-item saved successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteSubInitiative = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("sub_initiatives").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sub_initiatives"] });
      toast.success("Sub-item deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
};
