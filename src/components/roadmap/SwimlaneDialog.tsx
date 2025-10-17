import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Swimlane } from "@/types/roadmap";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, X } from "lucide-react";

interface SwimlaneDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (swimlane: Omit<Swimlane, "id"> | Swimlane) => void;
  onDelete?: () => void;
  swimlane: Swimlane | null;
}

export const SwimlaneDialog = ({
  open,
  onOpenChange,
  onSave,
  onDelete,
  swimlane,
}: SwimlaneDialogProps) => {
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [logoSize, setLogoSize] = useState<"small" | "medium" | "large">("medium");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (swimlane) {
      setName(swimlane.name);
      setLogoUrl(swimlane.logoUrl || "");
      setLogoSize(swimlane.logoSize || "medium");
    } else {
      setName("");
      setLogoUrl("");
      setLogoSize("medium");
    }
    setLogoFile(null);
  }, [swimlane, open]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      setLogoFile(file);
      setLogoUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoUrl("");
  };

  const uploadLogo = async (): Promise<string | null> => {
    if (!logoFile) return logoUrl || null;

    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileExt = logoFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('swimlane-logos')
        .upload(fileName, logoFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('swimlane-logos')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error: any) {
      toast.error(`Upload failed: ${error.message}`);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (name.trim()) {
      let finalLogoUrl = logoUrl;
      
      if (logoFile) {
        const uploadedUrl = await uploadLogo();
        if (!uploadedUrl) return;
        finalLogoUrl = uploadedUrl;
      }

      if (swimlane) {
        onSave({ 
          ...swimlane, 
          name: name.trim(),
          logoUrl: finalLogoUrl,
          logoSize: logoSize,
        });
      } else {
        onSave({ 
          name: name.trim(),
          logoUrl: finalLogoUrl,
          logoSize: logoSize,
        });
      }
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{swimlane ? "Edit Swimlane" : "Add Swimlane"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Swimlane Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter swimlane name"
            />
          </div>

          <div className="grid gap-2">
            <Label>Vendor Logo</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            {logoUrl ? (
              <div className="space-y-2">
                <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                  <img 
                    src={logoUrl} 
                    alt="Logo preview" 
                    className="w-full h-full object-contain"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6"
                    onClick={handleRemoveLogo}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Logo
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Logo
              </Button>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="logoSize">Logo Size</Label>
            <Select value={logoSize} onValueChange={(value: "small" | "medium" | "large") => setLogoSize(value)}>
              <SelectTrigger id="logoSize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="gap-2">
          {swimlane && onDelete && (
            <Button variant="destructive" onClick={onDelete}>
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={uploading}>
            {uploading ? "Uploading..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
