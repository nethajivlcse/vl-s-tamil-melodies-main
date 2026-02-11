import { useSongs } from "@/hooks/useSongs";
import { SongRow } from "@/components/cards/SongRow";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Loader2 } from "lucide-react";
import { usePlayerStore } from "@/stores/playerStore";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export function SongsPage() {
  const { data: songs = [], isLoading } = useSongs();
  const { setQueue } = usePlayerStore();

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="pb-32 lg:pb-24">
      <div className="flex items-center justify-between mb-6">
        <SectionHeader title="All Songs" subtitle={`${songs.length} songs`} showSeeAll={false} />
        {songs.length > 0 && (
          <Button onClick={() => setQueue(songs, 0)} size="sm" className="gap-2">
            <Play className="w-4 h-4" /> Play All
          </Button>
        )}
      </div>
      {songs.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No songs uploaded yet. Upload your first song!</div>
      ) : (
        <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
          {songs.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
        </div>
      )}
    </div>
  );
}
