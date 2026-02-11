import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DbSong } from "@/types/music";

export function useSongs() {
  return useQuery({
    queryKey: ["songs"],
    queryFn: async (): Promise<DbSong[]> => {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useUploadSong() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      artistName,
      albumName,
      genre,
      audioFile,
      coverFile,
      duration,
      userId,
    }: {
      title: string;
      artistName: string;
      albumName: string;
      genre: string;
      audioFile: File;
      coverFile?: File;
      duration: number;
      userId: string;
    }) => {
      // Upload audio
      const audioPath = `${userId}/${Date.now()}-${audioFile.name}`;
      const { error: audioErr } = await supabase.storage
        .from("songs")
        .upload(audioPath, audioFile);
      if (audioErr) throw audioErr;
      const { data: audioUrlData } = supabase.storage.from("songs").getPublicUrl(audioPath);

      // Upload cover if provided
      let coverUrl: string | null = null;
      if (coverFile) {
        const coverPath = `${userId}/${Date.now()}-${coverFile.name}`;
        const { error: coverErr } = await supabase.storage
          .from("covers")
          .upload(coverPath, coverFile);
        if (coverErr) throw coverErr;
        const { data: coverUrlData } = supabase.storage.from("covers").getPublicUrl(coverPath);
        coverUrl = coverUrlData.publicUrl;
      }

      const { error } = await supabase.from("songs").insert({
        title,
        artist_name: artistName,
        album_name: albumName,
        genre,
        audio_url: audioUrlData.publicUrl,
        cover_url: coverUrl,
        duration,
        uploaded_by: userId,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["songs"] }),
  });
}

export function useDeleteSong() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ songId, audioUrl, coverUrl }: { songId: string; audioUrl: string; coverUrl?: string | null }) => {
      // Extract path from URL for storage deletion
      const extractPath = (url: string, bucket: string) => {
        const marker = `/storage/v1/object/public/${bucket}/`;
        const idx = url.indexOf(marker);
        return idx !== -1 ? url.substring(idx + marker.length) : null;
      };

      const audioPath = extractPath(audioUrl, "songs");
      if (audioPath) {
        await supabase.storage.from("songs").remove([audioPath]);
      }
      if (coverUrl) {
        const coverPath = extractPath(coverUrl, "covers");
        if (coverPath) {
          await supabase.storage.from("covers").remove([coverPath]);
        }
      }

      const { error } = await supabase.from("songs").delete().eq("id", songId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["songs"] }),
  });
}
