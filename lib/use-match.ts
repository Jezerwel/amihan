import { useEffect, useState } from 'react';

/** true once the page runs on a screen that matches; false on the server and in the first render */
export function useMatch(query: string) {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [query]);
  return wide;
}
