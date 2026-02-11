import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { PlayerBar } from "@/components/player/PlayerBar";
import { ListenNowPage } from "@/pages/ListenNow";
import { SongsPage } from "@/pages/SongsPage";
import { AlbumsPage } from "@/pages/AlbumsPage";
import { ArtistsPage } from "@/pages/ArtistsPage";
import { FavoritesPage } from "@/pages/FavoritesPage";
import { PlaylistsPage } from "@/pages/PlaylistsPage";
import { usePlayerStore } from "@/stores/playerStore";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const [activeTab, setActiveTab] = useState("listen");
  const { currentSong } = usePlayerStore();
  const navigate = useNavigate();

  const handleTabChange = (tab: string) => {
    if (tab === "auth") {
      navigate("/auth");
      return;
    }
    setActiveTab(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "listen":
        return <ListenNowPage />;
      case "browse":
        return <SongsPage />;
      case "songs":
        return <SongsPage />;
      case "albums":
        return <AlbumsPage />;
      case "artists":
        return <ArtistsPage />;
      case "recently-added":
        return <ListenNowPage />;
      case "favorites":
        return <FavoritesPage />;
      case "playlists":
        return <PlaylistsPage />;
      case "library":
        return <SongsPage />;
      default:
        return <ListenNowPage />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="p-4 lg:p-8">{renderContent()}</div>
      </main>
      <PlayerBar />
      <MobileNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default Index;
