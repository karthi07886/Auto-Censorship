import { Preferences, Category } from './types';
import { ShieldAlert, Sword, HeartPulse, Type, AlertTriangle, EyeOff } from 'lucide-react';

export const DEFAULT_PREFERENCES: Preferences = {
  blurType: 'blur',
  intensity: 15,
  autoProcess: true,
  categories: {
    blood: true,
    weapons: true,
    nudity: true,
    violence: true,
    text: false,
    symbols: false,
  },
};

export const CATEGORY_CONFIG: Record<Category, { label: string; icon: any; color: string }> = {
  blood: { label: 'Blood / Gore', icon: HeartPulse, color: 'text-red-500' },
  weapons: { label: 'Weapons', icon: Sword, color: 'text-orange-500' },
  violence: { label: 'Violence', icon: ShieldAlert, color: 'text-amber-500' },
  nudity: { label: 'Nudity', icon: EyeOff, color: 'text-pink-500' },
  text: { label: 'Sensitive Text', icon: Type, color: 'text-blue-500' },
  symbols: { label: 'Hate Symbols', icon: AlertTriangle, color: 'text-yellow-500' },
};
