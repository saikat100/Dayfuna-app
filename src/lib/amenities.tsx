import {
  ArrowUpDown,
  Baby,
  Bath,
  Car,
  Check,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Laptop,
  PawPrint,
  Refrigerator,
  Shirt,
  ShieldCheck,
  Snowflake,
  Sun,
  Trees,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
  Wind,
  WavesLadder,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

export interface AmenityDef {
  key: string;
  label: string;
  Icon: LucideIcon;
}

export const AMENITIES: AmenityDef[] = [
  { key: 'wifi', label: 'Wi-Fi', Icon: Wifi },
  { key: 'ac', label: 'Air conditioning', Icon: Snowflake },
  { key: 'kitchen', label: 'Kitchen', Icon: UtensilsCrossed },
  { key: 'parking', label: 'Parking', Icon: Car },
  { key: 'generator', label: 'Backup generator', Icon: Zap },
  { key: 'lift', label: 'Lift', Icon: ArrowUpDown },
  { key: 'balcony', label: 'Balcony', Icon: Sun },
  { key: 'pool', label: 'Swimming pool', Icon: WavesLadder },
  { key: 'breakfast', label: 'Breakfast', Icon: Coffee },
  { key: 'tv', label: 'TV', Icon: Tv },
  { key: 'washing_machine', label: 'Washing machine', Icon: WashingMachine },
  { key: 'security', label: 'Security', Icon: ShieldCheck },
  { key: 'hot_water', label: 'Hot water', Icon: Droplets },
  { key: 'fridge', label: 'Fridge', Icon: Refrigerator },
  { key: 'workspace', label: 'Workspace', Icon: Laptop },
  { key: 'hair_dryer', label: 'Hair dryer', Icon: Wind },
  { key: 'heating', label: 'Heating', Icon: Flame },
  { key: 'iron', label: 'Iron', Icon: Shirt },
  { key: 'bathtub', label: 'Bathtub', Icon: Bath },
  { key: 'gym', label: 'Gym', Icon: Dumbbell },
  { key: 'garden', label: 'Garden', Icon: Trees },
  { key: 'crib', label: 'Crib', Icon: Baby },
  { key: 'pets_allowed', label: 'Pets allowed', Icon: PawPrint },
];

const AMENITY_BY_KEY = new Map(AMENITIES.map(a => [a.key, a]));

/** Unknown keys still render: `smart_lock` becomes "Smart lock" with a check icon. */
export function amenityDef(key: string): AmenityDef {
  const found = AMENITY_BY_KEY.get(key);
  if (found) return found;
  const label = key.replace(/[_-]+/g, ' ').replace(/^./, c => c.toUpperCase());
  return { key, label, Icon: Check };
}

export function amenityLabel(key: string): string {
  return amenityDef(key).label;
}
