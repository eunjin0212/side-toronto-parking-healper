import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface FilterGroupProps {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}

export function FilterGroup({ icon: Icon, label, children }: FilterGroupProps) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center gap-1">
        <Icon size={10} className="text-gray-400 shrink-0" />
        <span className="text-[9px] font-bold tracking-widest text-gray-400 uppercase whitespace-nowrap">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}
