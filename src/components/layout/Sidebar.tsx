import { Home, Search, Radio, Library, ListMusic, Music2, Heart, Clock, LogOut, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { usePlaylists } from "@/hooks/usePlaylists";
import { CreatePlaylistDialog } from "@/components/songs/CreatePlaylistDialog";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const mainNavItems = [
  { id: "listen", label: "Listen Now", icon: Home },
  { id: "browse", label: "Browse", icon: Search },
];

const libraryItems = [
  { id: "recently-added", label: "Recently Added", icon: Clock },
  { id: "artists", label: "Artists", icon: Music2 },
  { id: "albums", label: "Albums", icon: ListMusic },
  { id: "songs", label: "Songs", icon: ListMusic },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "playlists", label: "Playlists", icon: Library },
];

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user, signOut } = useAuth();
  const { data: playlists = [] } = usePlaylists();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="hidden lg:flex flex-col w-64 h-full bg-sidebar border-r border-sidebar-border"
    >
      <div className="p-6 pb-4">
        <h1 className="text-2xl font-bold text-foreground">
          <span className="text-gradient">VL'S</span> Music
        </h1>
      </div>

      <nav className="px-3 mb-6">
        <ul className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive && "text-primary")} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-3 flex-1 overflow-y-auto scrollbar-thin">
        <h3 className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Library</h3>
        <ul className="space-y-1">
          {libraryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive && "text-primary")} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Playlists */}
      <div className="px-3 pb-2">
        <h3 className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Playlists</h3>
        <ul className="space-y-1">
          {playlists.slice(0, 5).map((pl) => (
            <li key={pl.id}>
              <button
                onClick={() => onTabChange("playlists")}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all duration-200"
              >
                <div className="w-4 h-4 bg-gradient-to-br from-primary to-pink-400 rounded" />
                <span className="truncate">{pl.name}</span>
              </button>
            </li>
          ))}
          {user && <li><CreatePlaylistDialog /></li>}
        </ul>
      </div>

      {/* Auth */}
      <div className="px-3 pb-6 border-t border-sidebar-border pt-3">
        {user ? (
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        ) : (
          <button
            onClick={() => onTabChange("auth")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-primary font-medium hover:bg-sidebar-accent/50 transition-all duration-200"
          >
            Sign In
          </button>
        )}
      </div>
    </motion.aside>
  );
}
