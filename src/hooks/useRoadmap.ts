import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Roadmap {
  id: string;
  user_id: string;
  title: string;
  subtext: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const useRoadmap = () => {
  return useQuery({
    queryKey: ["roadmap"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error("Roadmap query: User not authenticated");
        throw new Error("Not authenticated");
      }

      console.log("Fetching roadmap for user:", user.id);
      const { data, error } = await supabase
        .from("roadmaps")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching roadmap:", error);
        throw error;
      }
      
      // If no roadmap exists, create one with defaults
      if (!data) {
        console.log("No roadmap found, creating new one");
        const { data: newRoadmap, error: insertError } = await supabase
          .from("roadmaps")
          .insert({
            user_id: user.id,
            title: "Strategic Roadmap",
            subtext: "Business goals and initiatives",
          })
          .select()
          .single();

        if (insertError) {
          console.error("Error creating roadmap:", insertError);
          throw insertError;
        }
        console.log("Created new roadmap:", newRoadmap);
        return newRoadmap as Roadmap;
      }

      console.log("Found existing roadmap:", data);
      return data as Roadmap;
    },
  });
};

export const usePublishedRoadmap = (userId: string) => {
  return useQuery({
    queryKey: ["roadmap", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("roadmaps")
        .select("*")
        .eq("user_id", userId)
        .eq("published", true)
        .single();

      if (error) throw error;
      return data as Roadmap;
    },
  });
};

export const useUpdateRoadmap = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Roadmap>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error("Update roadmap: User not authenticated");
        throw new Error("Not authenticated");
      }

      console.log("Updating roadmap with:", updates);
      const { data, error } = await supabase
        .from("roadmaps")
        .update(updates)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        console.error("Error updating roadmap:", error);
        throw error;
      }
      console.log("Roadmap updated successfully:", data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roadmap"] });
      toast.success("Roadmap updated");
    },
    onError: (error: Error) => {
      console.error("Update roadmap mutation error:", error);
      toast.error(error.message);
    },
  });
};
