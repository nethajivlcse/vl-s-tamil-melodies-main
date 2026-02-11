import { useMemo } from "react";
import { useSongs } from "@/hooks/useSongs";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Loader2, Music } from "lucide-react";
import { motion } from "framer-motion";

export function ArtistsPage() {
  const { data: songs = [], isLoading } = useSongs();

  const artists = useMemo(() => {
    const map = new Map<string, number>();
    songs.forEach((s) => {
      map.set(s.artist_name, (map.get(s.artist_name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [songs]);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="pb-32 lg:pb-24">
      <SectionHeader title="Artists" subtitle={`${artists.length} artists`} showSeeAll={false} />
      {artists.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No artists yet</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {artists.map((artist) => (
            <motion.div key={artist.name} whileHover={{ scale: 1.02 }} className="text-center cursor-pointer">
              <div className="aspect-square rounded-full bg-muted flex items-center justify-center mx-auto mb-3 shadow-lg w-32 h-32">
                <Music className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-sm truncate">{artist.name}</h3>
              <p className="text-xs text-muted-foreground">{artist.count} songs</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
