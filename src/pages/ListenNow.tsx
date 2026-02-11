import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { SongRow } from "@/components/cards/SongRow";
import { SearchBar } from "@/components/ui/SearchBar";
import { useSongs } from "@/hooks/useSongs";
import { UploadSongDialog } from "@/components/songs/UploadSongDialog";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Music } from "lucide-react";
import { usePlayerStore } from "@/stores/playerStore";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export function ListenNowPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: songs = [], isLoading } = useSongs();
  const { user } = useAuth();
  const { setQueue } = usePlayerStore();

  const filteredSongs = useMemo(() => {
    if (!searchQuery) return songs;
    const q = searchQuery.toLowerCase();
    return songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist_name.toLowerCase().includes(q) ||
        s.album_name.toLowerCase().includes(q)
    );
  }, [searchQuery, songs]);

  const recentSongs = useMemo(() => [...songs].slice(0, 10), [songs]);
  const isSearching = searchQuery.length > 0;

  return (
    <div className="min-h-screen pb-32 lg:pb-24">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border/50 -mx-4 lg:-mx-8 px-4 lg:px-8 py-4 mb-6">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <h1 className="text-xl font-bold"><span className="text-gradient">VL'S</span> Music</h1>
          </div>
          <div className="hidden lg:block"><h2 className="text-2xl font-bold">Listen Now</h2></div>
          <div className="flex items-center gap-3">
            <SearchBar onSearch={setSearchQuery} />
            {user && <UploadSongDialog />}
          </div>
        </div>
      </header>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : isSearching ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <SectionHeader title={`Results for "${searchQuery}"`} showSeeAll={false} />
          {filteredSongs.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No results found</div>
          ) : (
            <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
              {filteredSongs.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
            </div>
          )}
        </motion.div>
      ) : songs.length === 0 ? (
        <div className="text-center py-20">
          <Music className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-bold mb-2">No songs yet</h2>
          <p className="text-muted-foreground mb-4">
            {user ? "Upload your first song to get started!" : "Sign in to upload and listen to music."}
          </p>
        </div>
      ) : (
        <>
          {/* Recently Added */}
          <section className="mb-10">
            <div className="flex items-center justify-between">
              <SectionHeader title="Recently Added" subtitle="Latest uploads" showSeeAll={false} />
              {recentSongs.length > 0 && (
                <Button onClick={() => setQueue(recentSongs, 0)} size="sm" variant="ghost" className="gap-2">
                  <Play className="w-4 h-4" /> Play All
                </Button>
              )}
            </div>
            <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
              {recentSongs.map((song, i) => <SongRow key={song.id} song={song} index={i} />)}
            </div>
          </section>

          {/* Categories */}
          <section>
            <SectionHeader title="Browse by Category" showSeeAll={false} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {["Kollywood Hits", "90s Melodies", "Tamil Indie", "Carnatic Fusion", "Party Anthems", "Romantic Hits", "Devotional", "Folk & Traditional"].map((category, index) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className="relative h-24 rounded-xl overflow-hidden cursor-pointer group"
                  style={{
                    background: `linear-gradient(135deg, hsl(${(index * 45) % 360}, 70%, 50%), hsl(${((index * 45) + 40) % 360}, 80%, 40%))`
                  }}
                >
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                  <div className="relative z-10 h-full flex items-end p-4">
                    <h3 className="font-semibold text-white text-sm">{category}</h3>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
