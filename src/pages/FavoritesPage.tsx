import { useFavorites } from "@/hooks/useFavorites";
import { SongRow } from "@/components/cards/SongRow";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { DbSong } from "@/types/music";

export function FavoritesPage() {
  const { user } = useAuth();
  const { data: favorites = [], isLoading } = useFavorites();

  if (!user) {
    return <div className="text-center py-20 text-muted-foreground">Sign in to see your favorites</div>;
  }

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const songs: DbSong[] = favorites
    .map((f: any) => f.songs)
    .filter(Boolean);

  return (
    <div className="pb-32 lg:pb-24">
      <SectionHeader title="Favorites" subtitle={`${songs.length} songs`} showSeeAll={false} />
      {songs.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No favorites yet. Like songs to add them here!</div>
      ) : (
        <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
          {songs.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
        </div>
      )}
    </div>
  );
}
