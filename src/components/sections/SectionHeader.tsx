import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  showSeeAll?: boolean;
  onSeeAll?: () => void;
  children?: ReactNode;
}

export function SectionHeader({ title, subtitle, showSeeAll = true, onSeeAll, children }: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-end justify-between mb-5"
    >
      <div>
        <h2 className="text-xl lg:text-2xl font-bold">{title}</h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {showSeeAll && (
        <button 
          onClick={onSeeAll}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline transition-colors"
        >
          See All
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
      {children}
    </motion.div>
  );
}
