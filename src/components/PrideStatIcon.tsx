import {
  Calendar,
  Clock,
  Compass,
  Heart,
  Landmark,
  MapPin,
  Mountain,
  Sparkles,
  Sprout,
  UtensilsCrossed,
} from 'lucide-react';
import type { PrideStatIcon } from '@/types/tourism';

export const PRIDE_STAT_ICON_OPTIONS: { value: PrideStatIcon; label: string }[] = [
  { value: 'landmark', label: 'Heritage / Church' },
  { value: 'map-pin', label: 'Map / Barangays' },
  { value: 'clock', label: 'Travel Time' },
  { value: 'compass', label: 'Explore / Compass' },
  { value: 'mountain', label: 'Nature / Highlands' },
  { value: 'sprout', label: 'Farms / Harvest' },
  { value: 'utensils', label: 'Food & Dining' },
  { value: 'calendar', label: 'Events / Seasons' },
  { value: 'sparkles', label: 'Highlight / Sparkles' },
  { value: 'heart', label: 'Community / Pride' },
  { value: 'none', label: 'None (Text Only)' },
];

export const PRIDE_STAT_LINK_PRESETS: { label: string; value: string }[] = [
  { label: 'No link', value: '' },
  { label: 'All Destinations', value: '/destinations' },
  { label: 'Interactive Map', value: '/map' },
  { label: 'Plan Your Visit', value: '/plan-your-visit' },
  { label: 'Itineraries', value: '/itineraries' },
  { label: 'Heritage & Religious', value: '/categories/heritage-religious' },
  { label: 'Nature & Ecotourism', value: '/categories/nature-ecotourism' },
  { label: 'Farm & Agri-Tourism', value: '/categories/farm-agritourism' },
  { label: 'Leisure & Recreation', value: '/categories/leisure-recreation' },
  { label: 'Food & Dining', value: '/categories/food-dining' },
];

export function PrideStatIconGlyph({
  icon,
  className = 'w-4 h-4',
}: {
  icon?: PrideStatIcon;
  className?: string;
}) {
  switch (icon) {
    case 'landmark':
      return <Landmark className={className} />;
    case 'map-pin':
      return <MapPin className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'utensils':
      return <UtensilsCrossed className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'heart':
      return <Heart className={className} />;
    default:
      return null;
  }
}
