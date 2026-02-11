import { Home, Search, Library, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navItems = [
  { id: "listen", label: "Listen", icon: Home },
  { id: "browse", label: "Browse", icon: Search },
  { id: "library", label: "Library", icon: Library },
  { id: "profile", label: "Profile", icon: User },
];

export function MobileNav({ activeTab, onTabChange }: MobileNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-player border-t border-player-border glass-strong">
      <ul className="flex justify-around items-center h-16 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <li key={item.id} className="flex-1">
              <button
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full flex flex-col items-center justify-center gap-1 py-2 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
