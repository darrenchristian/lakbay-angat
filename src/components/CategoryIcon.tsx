import {
  Camera,
  Church,
  Coffee,
  Compass,
  Landmark,
  MapPin,
  Mountain,
  Music,
  ShoppingBag,
  Sparkles,
  Sprout,
  Tent,
  Trees,
  UtensilsCrossed,
  Waves,
} from 'lucide-react';
import type { CategoryIconName } from '@/types/tourism';

export const CATEGORY_ICON_OPTIONS: Array<{ value: CategoryIconName; label: string }> = [
  { value: 'Landmark', label: 'Heritage' },
  { value: 'Church', label: 'Church / Faith' },
  { value: 'Mountain', label: 'Nature / Hills' },
  { value: 'Waves', label: 'River / Falls' },
  { value: 'Sprout', label: 'Farm / Agri' },
  { value: 'Trees', label: 'Leisure / Park' },
  { value: 'Tent', label: 'Camp / Resort' },
  { value: 'UtensilsCrossed', label: 'Food / Dining' },
  { value: 'Coffee', label: 'Café / Brews' },
  { value: 'ShoppingBag', label: 'Crafts / Shop' },
  { value: 'Music', label: 'Festival / Arts' },
  { value: 'Camera', label: 'Photo Spot' },
  { value: 'Compass', label: 'Adventure' },
  { value: 'Sparkles', label: 'Highlight' },
  { value: 'MapPin', label: 'Landmark Pin' },
];

export const CATEGORY_ICON_MAP = {
  Landmark,
  Mountain,
  Sprout,
  Trees,
  UtensilsCrossed,
  Compass,
  Waves,
  Camera,
  Music,
  ShoppingBag,
  Church,
  Tent,
  Coffee,
  Sparkles,
  MapPin,
} as const;

export function CategoryIcon({
  iconName,
  className = 'w-4 h-4',
}: {
  iconName: CategoryIconName;
  className?: string;
}) {
  const Icon = CATEGORY_ICON_MAP[iconName] ?? Compass;
  return <Icon className={className} />;
}
