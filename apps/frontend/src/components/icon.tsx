import type { ComponentType } from 'react';
import * as LucideIcons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

// lucide-react's namespace also exports non-icon helpers, so treat it as a loose lookup table
const iconMap = LucideIcons as unknown as Record<string, ComponentType<LucideProps> | undefined>;

interface IconProps {
  name: string;
  className?: string;
}

// Any Lucide icon name from the JSON; anything else (an emoji, a word) is shown as text
export default function Icon({ name, className = 'h-5 w-5' }: IconProps) {
  const Cmp = iconMap[name];
  return Cmp ? <Cmp className={className} aria-hidden="true" /> : <span aria-hidden="true">{name}</span>;
}