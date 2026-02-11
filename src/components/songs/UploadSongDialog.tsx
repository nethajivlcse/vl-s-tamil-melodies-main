import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUploadSong } from "@/hooks/useSongs";
import { useAuth } from "@/hooks/useAuth";
import { Upload, Loader2, Music } from "lucide-react";
import { toast } from "sonner";

export function UploadSongDialog() {
  const { user } = useAuth();
  const uploadSong = useUploadSong();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [albumName, setAlbumName] = useState("");
  const [genre, setGenre] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setTitle("");
    setArtistName("");
    setAlbumName("");
    setGenre("");
    setAudioFile(null);
    setCoverFile(null);
  };

  const getDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.addEventListener("loadedmetadata", () => {
        resolve(audio.duration);
      });
      audio.src = URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !audioFile) return;

    try {
      const duration = await getDuration(audioFile);
      await uploadSong.mutateAsync({
        title,
        artistName,
        albumName,
        genre,
        audioFile,
        coverFile: coverFile || undefined,
        duration,
        userId: user.id,
      });
      toast.success("Song uploaded!");
      resetForm();
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Upload className="w-4 h-4" />
          Upload
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="w-5 h-5 text-primary" />
            Upload Song
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Title *</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Artist Name *</label>
            <Input value={artistName} onChange={(e) => setArtistName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Album</label>
              <Input value={albumName} onChange={(e) => setAlbumName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Genre</label>
              <Input value={genre} onChange={(e) => setGenre(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Audio File * (.mp3, .wav)</label>
            <Input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Cover Image (optional)</label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={uploadSong.isPending}>
            {uploadSong.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Upload Song
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
