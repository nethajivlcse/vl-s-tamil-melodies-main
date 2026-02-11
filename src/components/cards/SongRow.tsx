import { DbSong } from "@/types/music";
import { usePlayerStore } from "@/stores/playerStore";
import { formatTime } from "@/lib/formatTime";
import { Play, Pause, Trash2, Heart, Music } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteSong } from "@/hooks/useSongs";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface SongRowProps {
  song: DbSong;
  index: number;
  showAlbum?: boolean;
}

export function SongRow({ song, index, showAlbum = true }: SongRowProps) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayerStore();
  const { user } = useAuth();
  const deleteSong = useDeleteSong();
  const { data: favoriteIds = [] } = useFavoriteIds();
  const toggleFavorite = useToggleFavorite();

  const isCurrentSong = currentSong?.id === song.id;
  const isThisPlaying = isCurrentSong && isPlaying;
  const isOwner = user?.id === song.uploaded_by;
  const isFav = favoriteIds.includes(song.id);

  const handleClick = () => {
    if (isCurrentSong) {
      togglePlay();
    } else {
      playSong(song);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteSong.mutateAsync({
        songId: song.id,
        audioUrl: song.audio_url,
        coverUrl: song.cover_url,
      });
      toast.success("Song deleted");
    } catch {
      toast.error("Failed to delete song");
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Sign in to add favorites");
      return;
    }
    toggleFavorite.mutate({ songId: song.id, isFavorite: isFav });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      onClick={handleClick}
      className={cn(
        "group flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer transition-colors",
        isCurrentSong ? "bg-primary/10" : "hover:bg-muted/50"
      )}
    >
      {/* Index / Play */}
      <div className="w-6 text-center">
        {isThisPlaying ? (
          <div className="flex items-center justify-center gap-0.5 h-4">
            <div className="w-0.5 bg-primary rounded-full now-playing-bar h-3" />
            <div className="w-0.5 bg-primary rounded-full now-playing-bar h-4" />
            <div className="w-0.5 bg-primary rounded-full now-playing-bar h-2" />
          </div>
        ) : (
          <>
            <span className={cn("text-sm text-muted-foreground group-hover:hidden", isCurrentSong && "text-primary font-medium")}>
              {index + 1}
            </span>
            <button className="hidden group-hover:block text-foreground">
              <Play className="w-4 h-4 ml-0.5" />
            </button>
          </>
        )}
      </div>

      {/* Cover */}
      {song.cover_url ? (
        <img src={song.cover_url} alt={song.title} className="w-10 h-10 rounded object-cover" />
      ) : (
        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
          <Music className="w-4 h-4 text-muted-foreground" />
        </div>
      )}

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={cn("font-medium text-sm truncate", isCurrentSong && "text-primary")}>{song.title}</p>
        <p className="text-xs text-muted-foreground truncate">{song.artist_name}</p>
      </div>

      {showAlbum && song.album_name && (
        <div className="hidden md:block w-40 truncate text-sm text-muted-foreground">{song.album_name}</div>
      )}

      <div className="w-12 text-right text-sm text-muted-foreground">{formatTime(song.duration)}</div>

      {/* Favorite */}
      <button
        onClick={handleFavorite}
        className={cn("p-1 transition-all", isFav ? "text-primary" : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground")}
      >
        <Heart className={cn("w-4 h-4", isFav && "fill-current")} />
      </button>

      {/* Delete */}
      {isOwner && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="p-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{song.title}"?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the song and its audio file.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </motion.div>
  );
}
