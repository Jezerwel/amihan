'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

const FIRST = 10;

/** a long list opens with its first rows and one button for the rest; a short one shows everything and no button */
export function useShowAll<T>(rows: T[]) {
  const [all, setAll] = useState(false);
  const long = rows.length > FIRST;
  return {
    shown: all ? rows : rows.slice(0, FIRST),
    more: long && (
      <div className="border-t p-2">
        <Button variant="ghost" size="sm" className="w-full" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? `Show the first ${FIRST}` : `Show all ${rows.length}`}
        </Button>
      </div>
    ),
  };
}
