import { Armchair, Film, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { Category, CategoryFilter } from '../../shared/types';

interface CategoryIconProps {
  category: Category | CategoryFilter;
  size?: number;
  strokeWidth?: number;
}

export default function CategoryIcon({ category, size = 20, strokeWidth = 2 }: CategoryIconProps) {
  if (category === 'cinema') {
    return <Film size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  if (category === 'restaurant') {
    return <UtensilsCrossed size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  if (category === 'spa') {
    return <Armchair size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  return <Sparkles size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
