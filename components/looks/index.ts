import type { ComponentType } from 'react';
import type { Property } from '@/lib/site';
import { SkyHome, SkyPlace } from './sky';
import { NamesHome, NamesPlace } from './names';
import { IslandsHome, IslandsPlace } from './islands';

export const looks = ['sky', 'names', 'islands'] as const;
export type Look = (typeof looks)[number];
export const homes: Record<Look, ComponentType> = { sky: SkyHome, names: NamesHome, islands: IslandsHome };
export const placePages: Record<Look, ComponentType<{ p: Property }>> = { sky: SkyPlace, names: NamesPlace, islands: IslandsPlace };
