import { create } from 'zustand';
import { Howl } from 'howler';
import { DbSong, RepeatMode } from '@/types/music';

interface PlayerStore {
  currentSong: DbSong | null;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  queue: DbSong[];
  queueIndex: number;
  howl: Howl | null;

  playSong: (song: DbSong) => void;
  pauseSong: () => void;
  resumeSong: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  setVolume: (volume: number) => void;
  seekTo: (time: number) => void;
  setProgress: (progress: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setQueue: (songs: DbSong[], startIndex?: number) => void;
  addToQueue: (song: DbSong) => void;
  clearQueue: () => void;
}

let animationFrameId: number | null = null;

function startProgressUpdater(set: any, get: any) {
  const update = () => {
    const { howl, isPlaying } = get();
    if (howl && isPlaying) {
      set({ progress: howl.seek() as number });
      animationFrameId = requestAnimationFrame(update);
    }
  };
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(update);
}

function loadAndPlay(song: DbSong, set: any, get: any) {
  const { howl: oldHowl, volume } = get();
  if (oldHowl) {
    oldHowl.unload();
  }
  if (animationFrameId) cancelAnimationFrame(animationFrameId);

  const howl = new Howl({
    src: [song.audio_url],
    html5: true,
    volume,
    onplay: () => {
      set({ isPlaying: true, duration: howl.duration() });
      startProgressUpdater(set, get);
    },
    onend: () => {
      const { repeat } = get();
      if (repeat === 'one') {
        howl.seek(0);
        howl.play();
      } else {
        get().nextSong();
      }
    },
    onloaderror: () => {
      set({ isPlaying: false });
    },
  });

  set({ howl, currentSong: song, progress: 0 });
  howl.play();
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  volume: 0.7,
  progress: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',
  queue: [],
  queueIndex: 0,
  howl: null,

  playSong: (song) => {
    const { queue } = get();
    const idx = queue.findIndex(s => s.id === song.id);
    if (idx !== -1) {
      set({ queueIndex: idx });
    } else {
      set({ queue: [song], queueIndex: 0 });
    }
    loadAndPlay(song, set, get);
  },

  pauseSong: () => {
    const { howl } = get();
    howl?.pause();
    set({ isPlaying: false });
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
  },

  resumeSong: () => {
    const { howl } = get();
    howl?.play();
  },

  togglePlay: () => {
    const { isPlaying, howl, currentSong } = get();
    if (!currentSong || !howl) return;
    if (isPlaying) {
      howl.pause();
      set({ isPlaying: false });
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else {
      howl.play();
    }
  },

  nextSong: () => {
    const { queue, queueIndex, repeat, shuffle } = get();
    if (queue.length === 0) return;
    let nextIndex: number;
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (queueIndex < queue.length - 1) {
      nextIndex = queueIndex + 1;
    } else if (repeat === 'all') {
      nextIndex = 0;
    } else {
      set({ isPlaying: false });
      return;
    }
    set({ queueIndex: nextIndex });
    loadAndPlay(queue[nextIndex], set, get);
  },

  prevSong: () => {
    const { queue, queueIndex, progress } = get();
    if (queue.length === 0) return;
    if (progress > 3) {
      get().seekTo(0);
      return;
    }
    const prevIndex = queueIndex > 0 ? queueIndex - 1 : queue.length - 1;
    set({ queueIndex: prevIndex });
    loadAndPlay(queue[prevIndex], set, get);
  },

  setVolume: (volume) => {
    const v = Math.max(0, Math.min(1, volume));
    const { howl } = get();
    if (howl) howl.volume(v);
    set({ volume: v });
  },

  seekTo: (time) => {
    const { howl } = get();
    if (howl) {
      howl.seek(time);
      set({ progress: time });
    }
  },

  setProgress: (progress) => set({ progress }),

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  toggleRepeat: () => {
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const idx = modes.indexOf(get().repeat);
    set({ repeat: modes[(idx + 1) % modes.length] });
  },

  setQueue: (songs, startIndex = 0) => {
    set({ queue: songs, queueIndex: startIndex });
    if (songs.length > 0) {
      loadAndPlay(songs[startIndex], set, get);
    }
  },

  addToQueue: (song) => set((s) => ({ queue: [...s.queue, song] })),

  clearQueue: () => {
    const { howl } = get();
    if (howl) howl.unload();
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    set({ queue: [], queueIndex: 0, currentSong: null, isPlaying: false, howl: null, progress: 0 });
  },
}));
