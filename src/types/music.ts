export interface DbSong {
  id: string;
  title: string;
  artist_name: string;
  album_name: string;
  cover_url: string | null;
  audio_url: string;
  duration: number;
  genre: string;
  lyrics: string;
  uploaded_by: string;
  created_at: string;
}

export interface DbPlaylist {
  id: string;
  name: string;
  description: string;
  cover_url: string | null;
  user_id: string;
  created_at: string;
}

export interface DbFavorite {
  id: string;
  user_id: string;
  song_id: string;
  created_at: string;
}

export type RepeatMode = 'off' | 'all' | 'one';
