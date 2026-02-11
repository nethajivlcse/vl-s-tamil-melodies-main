import { Search } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({ onSearch, placeholder = "Search songs, artists, albums...", className }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    onSearch?.(value);
  };

  return (
    <div 
      className={cn(
        "relative flex items-center transition-all duration-300",
        isFocused ? "w-full md:w-96" : "w-64 md:w-72",
        className
      )}
    >
      <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        className={cn(
          "w-full h-10 pl-10 pr-4 rounded-full",
          "bg-muted/50 border border-transparent",
          "text-sm placeholder:text-muted-foreground",
          "focus:outline-none focus:border-primary/30 focus:bg-muted",
          "transition-all duration-300"
        )}
      />
    </div>
  );
}
