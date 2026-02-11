import { useState } from "react";
import { usePlaylists, usePlaylistSongs, useDeletePlaylist, useRemoveFromPlaylist } from "@/hooks/usePlaylists";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { SongRow } from "@/components/cards/SongRow";
import { CreatePlaylistDialog } from "@/components/songs/CreatePlaylistDialog";
import { Loader2, ArrowLeft, Trash2, ListMusic } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { DbSong } from "@/types/music";
import { toast } from "sonner";
import { motion } from "framer-motion";

export function PlaylistsPage() {
  const { user } = useAuth();
  const { data: playlists = [], isLoading } = usePlaylists();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: playlistSongs = [], isLoading: loadingSongs } = usePlaylistSongs(selectedId);
  const deletePlaylist = useDeletePlaylist();

  if (!user) return <div className="text-center py-20 text-muted-foreground">Sign in to manage playlists</div>;
  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  if (selectedId) {
    const pl = playlists.find((p) => p.id === selectedId);
    const songs: DbSong[] = playlistSongs.map((ps: any) => ps.songs).filter(Boolean);

    return (
      <div className="pb-32 lg:pb-24">
        <button onClick={() => setSelectedId(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Playlists
        </button>
        <SectionHeader title={pl?.name || "Playlist"} subtitle={`${songs.length} songs`} showSeeAll={false} />
        {loadingSongs ? (
          <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : songs.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No songs in this playlist</div>
        ) : (
          <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
            {songs.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pb-32 lg:pb-24">
      <div className="flex items-center justify-between mb-6">
        <SectionHeader title="Playlists" subtitle={`${playlists.length} playlists`} showSeeAll={false} />
        <CreatePlaylistDialog />
      </div>
      {playlists.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No playlists yet. Create one!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playlists.map((pl) => (
            <motion.div
              key={pl.id}
              whileHover={{ scale: 1.01 }}
              onClick={() => setSelectedId(pl.id)}
              className="flex items-center gap-4 p-4 rounded-xl bg-card hover:bg-muted/50 cursor-pointer border border-border/50"
            >
              <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                <ListMusic className="w-7 h-7 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{pl.name}</h3>
                <p className="text-sm text-muted-foreground truncate">{pl.description}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  deletePlaylist.mutate(pl.id, { onSuccess: () => toast.success("Playlist deleted") });
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
