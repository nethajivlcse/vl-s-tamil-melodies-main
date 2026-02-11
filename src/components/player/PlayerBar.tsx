import { usePlayerStore } from "@/stores/playerStore";
import { formatTime } from "@/lib/formatTime";
import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, VolumeX, ListMusic, Heart, Music
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/hooks/useAuth";

export function PlayerBar() {
  const {
    currentSong, isPlaying, volume, progress, duration, shuffle, repeat,
    togglePlay, nextSong, prevSong, setVolume, seekTo, toggleShuffle, toggleRepeat,
  } = usePlayerStore();

  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.7);
  const { user } = useAuth();
  const { data: favoriteIds = [] } = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();
  const isLiked = currentSong ? favoriteIds.includes(currentSong.id) : false;

  const handleVolumeChange = (value: number[]) => {
    const v = value[0];
    setVolume(v);
    setIsMuted(v === 0);
    if (v > 0) setPrevVolume(v);
  };

  const toggleMute = () => {
    if (isMuted) { setVolume(prevVolume); setIsMuted(false); }
    else { setPrevVolume(volume); setVolume(0); setIsMuted(true); }
  };

  const handleProgressChange = (value: number[]) => seekTo(value[0]);

  const handleLike = () => {
    if (!user || !currentSong) return;
    toggleFavorite.mutate({ songId: currentSong.id, isFavorite: isLiked });
  };

  if (!currentSong) return null;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="fixed bottom-0 lg:bottom-0 left-0 right-0 z-50 bg-player border-t border-player-border glass-strong"
    >
      {/* Mobile */}
      <div className="lg:hidden">
        <div className="flex items-center gap-3 p-3 pb-20">
          <AnimatePresence mode="wait">
            <motion.div key={currentSong.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="w-12 h-12 rounded-lg overflow-hidden shadow-lg flex-shrink-0">
              {currentSong.cover_url ? (
                <img src={currentSong.cover_url} alt={currentSong.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center"><Music className="w-5 h-5 text-muted-foreground" /></div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{currentSong.title}</p>
            <p className="text-xs text-muted-foreground truncate">{currentSong.artist_name}</p>
          </div>
          <button onClick={togglePlay} className="w-10 h-10 flex items-center justify-center rounded-full bg-primary text-primary-foreground">
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
        </div>
        <div className="absolute bottom-20 left-0 right-0 h-0.5 bg-muted">
          <div className="h-full bg-primary transition-all duration-200" style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }} />
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:flex items-center justify-between h-20 px-4">
        <div className="flex items-center gap-4 w-[280px]">
          <AnimatePresence mode="wait">
            <motion.div key={currentSong.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="w-14 h-14 rounded-lg overflow-hidden shadow-lg flex-shrink-0">
              {currentSong.cover_url ? (
                <img src={currentSong.cover_url} alt={currentSong.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center"><Music className="w-6 h-6 text-muted-foreground" /></div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{currentSong.title}</p>
            <p className="text-xs text-muted-foreground truncate">{currentSong.artist_name}</p>
          </div>
          <button onClick={handleLike} className={cn("p-2 rounded-full transition-colors", isLiked ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
            <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
          </button>
        </div>

        <div className="flex flex-col items-center max-w-[600px] flex-1 px-4">
          <div className="flex items-center gap-4 mb-2">
            <button onClick={toggleShuffle} className={cn("p-2 rounded-full transition-colors", shuffle ? "text-primary" : "text-muted-foreground hover:text-foreground")}><Shuffle className="w-4 h-4" /></button>
            <button onClick={prevSong} className="p-2 text-muted-foreground hover:text-foreground transition-colors"><SkipBack className="w-5 h-5" /></button>
            <button onClick={togglePlay} className="w-9 h-9 flex items-center justify-center rounded-full bg-foreground text-background hover:scale-105 transition-transform">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button onClick={nextSong} className="p-2 text-muted-foreground hover:text-foreground transition-colors"><SkipForward className="w-5 h-5" /></button>
            <button onClick={toggleRepeat} className={cn("p-2 rounded-full transition-colors", repeat !== 'off' ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
              {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="text-[11px] text-muted-foreground w-10 text-right">{formatTime(progress)}</span>
            <Slider value={[progress]} max={duration || 100} step={1} onValueChange={handleProgressChange} className="flex-1" />
            <span className="text-[11px] text-muted-foreground w-10">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-[280px] justify-end">
          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors"><ListMusic className="w-4 h-4" /></button>
          <button onClick={toggleMute} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <Slider value={[isMuted ? 0 : volume]} max={1} step={0.01} onValueChange={handleVolumeChange} className="w-24" />
        </div>
      </div>
    </motion.div>
  );
}
