import { useMemo } from "react";
import { useSongs } from "@/hooks/useSongs";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Loader2, Play, Music } from "lucide-react";
import { usePlayerStore } from "@/stores/playerStore";
import { motion } from "framer-motion";

export function AlbumsPage() {
  const { data: songs = [], isLoading } = useSongs();
  const { setQueue } = usePlayerStore();

  const albums = useMemo(() => {
    const map = new Map<string, typeof songs>();
    songs.forEach((s) => {
      const key = s.album_name || "Unknown Album";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return Array.from(map.entries()).map(([name, songs]) => ({ name, songs, cover: songs[0]?.cover_url, artist: songs[0]?.artist_name }));
  }, [songs]);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="pb-32 lg:pb-24">
      <SectionHeader title="Albums" subtitle={`${albums.length} albums`} showSeeAll={false} />
      {albums.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No albums yet</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {albums.map((album) => (
            <motion.div
              key={album.name}
              whileHover={{ y: -4 }}
              className="group cursor-pointer"
              onClick={() => setQueue(album.songs, 0)}
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 shadow-lg">
                {album.cover ? (
                  <img src={album.cover} alt={album.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center"><Music className="w-10 h-10 text-muted-foreground" /></div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center"><Play className="w-5 h-5 text-primary-foreground ml-0.5" /></div>
                </div>
              </div>
              <h3 className="font-semibold text-sm truncate">{album.name}</h3>
              <p className="text-xs text-muted-foreground truncate">{album.artist} · {album.songs.length} songs</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
