

# VL'S Music - Full Feature Implementation Plan

## Summary
Remove all hardcoded mock songs and build a complete backend-powered music app where users can sign up, log in, upload songs, listen online, delete songs, and manage their library with fully functional pages.

---

## 1. Database Setup

Create the following tables:

- **profiles** - User profile info (linked to auth.users)
  - `id` (UUID, FK to auth.users), `username`, `display_name`, `avatar_url`, `favorite_artist`, `created_at`

- **songs** - Uploaded song metadata
  - `id`, `title`, `artist_name`, `album_name`, `cover_url`, `audio_url`, `duration`, `genre`, `lyrics`, `uploaded_by` (FK to profiles), `created_at`

- **playlists** - User-created playlists
  - `id`, `name`, `description`, `cover_url`, `user_id` (FK to profiles), `created_at`

- **playlist_songs** - Junction table
  - `id`, `playlist_id`, `song_id`, `position`, `added_at`

- **favorites** - User's liked songs
  - `id`, `user_id`, `song_id`, `created_at`

### Storage
- Create a **songs** storage bucket (public) for audio files
- Create a **covers** storage bucket (public) for cover art images

### RLS Policies
- Songs: Anyone can read; authenticated users can insert their own; owners can delete
- Playlists: Owner can CRUD; others can read public playlists
- Favorites: Owner only
- Profiles: Users can read all; users can update their own

---

## 2. Authentication (Login / Sign Up)

- Create `/auth` page with Login and Sign Up tabs
- Fields: Email, Password, Display Name (signup only), Favorite Tamil Artist (signup only)
- Auto-create profile on signup via database trigger
- Add auth state provider wrapping the app
- Protected routes: redirect unauthenticated users to `/auth`
- Add logout button in sidebar

---

## 3. Song Upload Feature

- Create an **Upload Song** page/dialog accessible from sidebar
- Form fields: Title, Artist Name, Album Name, Genre, Audio File (.mp3/.wav), Cover Image (optional)
- Upload audio to `songs` storage bucket, cover to `covers` bucket
- Save metadata + storage URLs to `songs` table
- Auto-detect duration from audio file using HTML5 Audio API

---

## 4. Audio Playback with Howler.js

- Replace the simulated progress timer with real Howler.js audio playback
- Load song from `audio_url` stored in database
- Sync progress bar, duration, play/pause, next/prev, volume with Howler instance
- Support shuffle and repeat modes with real audio

---

## 5. Delete Songs

- Add a delete button (trash icon) on each song row
- Only the uploader can delete their own songs
- Deletes audio file from storage + metadata from database
- Confirmation dialog before deletion

---

## 6. Functional Pages

### Listen Now (Home)
- Fetch songs from database instead of mock data
- Show recently uploaded songs, top songs, and featured content

### Songs Page
- List all songs from database with search/filter
- Each row has play, like, and delete (if owner) actions

### Albums Page
- Group songs by `album_name` and display as album cards
- Click album to see its songs

### Artists Page
- Group songs by `artist_name` and display as artist cards

### Recently Added
- Show songs sorted by `created_at` descending

### Favorites
- Show songs the user has liked (from favorites table)
- Toggle like from song row or player bar

### Playlists
- List user's playlists in sidebar
- Create new playlist dialog
- Add/remove songs from playlists
- Playlist detail view showing songs

---

## 7. Remove Mock Data

- Delete `src/data/mockData.ts`
- Update all imports to use database queries via React Query hooks
- Create custom hooks: `useSongs`, `useAlbums`, `useArtists`, `usePlaylists`, `useFavorites`

---

## Technical Details

### New Files
- `src/pages/Auth.tsx` - Login/Signup page
- `src/pages/SongsPage.tsx` - All songs list
- `src/pages/AlbumsPage.tsx` - Albums grid
- `src/pages/ArtistsPage.tsx` - Artists grid  
- `src/pages/PlaylistPage.tsx` - Playlist detail
- `src/components/songs/UploadSongDialog.tsx` - Upload form
- `src/components/songs/DeleteSongButton.tsx` - Delete with confirmation
- `src/hooks/useSongs.ts` - Fetch/upload/delete songs
- `src/hooks/useAuth.ts` - Auth state management
- `src/hooks/usePlaylists.ts` - Playlist CRUD
- `src/hooks/useFavorites.ts` - Favorites toggle

### Modified Files
- `src/App.tsx` - Add routes, auth provider
- `src/pages/Index.tsx` - Wire up all tabs to real pages
- `src/pages/ListenNow.tsx` - Use DB data instead of mock
- `src/components/player/PlayerBar.tsx` - Real Howler.js playback
- `src/components/layout/Sidebar.tsx` - Add upload button, logout, dynamic playlists
- `src/components/cards/SongRow.tsx` - Add delete button
- `src/stores/playerStore.ts` - Integrate with Howler.js
- `src/types/music.ts` - Update types to match DB schema

### Database Migrations
1. Create profiles table + trigger for auto-creation on signup
2. Create songs, playlists, playlist_songs, favorites tables
3. Enable RLS with appropriate policies
4. Create storage buckets with public access policies

