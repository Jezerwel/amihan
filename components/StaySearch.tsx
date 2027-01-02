'use client';

// The home page's search bar and the seven places it finds. It asks what a guest knows first: where, when and how many.
// Dates are only offered when this site knows which nights are free (the Direct channel); without it, the bar asks for
// the place and the guests. On a small screen the bar is one button that opens a sheet with the same three questions.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { IconBuildingSkyscraper, IconBeach, IconMapPin, IconMinus, IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import { CalendarKey, StayCalendar } from '@/components/booking/StayCalendar';
import { StayCard } from '@/components/StayCard';
import { byNorthToSouth, islands, whereOf } from '@/components/places';
import { formatShort, type IsoDate } from '@/lib/booking/dates';
import { fullNights, overlaps, type Stay } from '@/lib/booking/rules';
import { ANY, MOST_GUESTS, searchQuery, stayOf, type Search } from '@/lib/booking/search';
import { useMatch } from '@/lib/use-match';
import { type Property } from '@/lib/site';

/** what the site knows about free nights; null while the Direct channel is off or the database cannot be reached */
export type Availability = { today: IsoDate; taken: Record<string, Stay[]> } | null;
type Part = 'where' | 'when' | 'who';

const places = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;
const guestsText = (n: number) => `${n} ${n === 1 ? 'guest' : 'guests'}`;
const fits = (p: Property, q: Search) => (!q.where || p.island === q.where || p.slug === q.where) && p.guests >= q.guests;
const whereText = (where: string) => {
  const p = byNorthToSouth.find((x) => x.slug === where);
  return p ? whereOf(p) : where || 'Anywhere';
};
const datesText = (q: Search) =>
  !q.checkIn ? 'Any dates' : q.checkOut ? `${formatShort(q.checkIn)} to ${formatShort(q.checkOut)}` : `${formatShort(q.checkIn)}, add check-out`;

/** the arrow keys move the choice, as in any radio group; a tap or Enter takes it and goes on to the next question */
function WhereList({ value, onChange, onPick }: { value: string; onChange: (where: string) => void; onPick: (where: string) => void }) {
  const row = (id: string, title: string, note: string, icon: ReactNode) => (
    <label key={id} className="where__row">
      <input type="radio" name="where" checked={value === id} onChange={() => onChange(id)}
        onClick={(e) => { if (e.detail > 0) onPick(id); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onPick(id); } }} />
      <span className="where__icon" aria-hidden="true">{icon}</span>
      <span><strong>{title}</strong><span className="where__note">{note}</span></span>
    </label>
  );
  return (
    <div className="where" role="radiogroup" aria-label="Where">
      {row('', 'Anywhere', `${places(byNorthToSouth.length)} in the Philippines`, <IconMapPin size={24} stroke={1.5} />)}
      {islands.map((island) => (
        <div key={island} className="where__group">
          {row(island, island, places(byNorthToSouth.filter((p) => p.island === island).length), <IconMapPin size={24} stroke={1.5} />)}
          {byNorthToSouth.filter((p) => p.island === island).map((p) => row(p.slug, whereOf(p), p.name,
            p.amenities.includes('beach') ? <IconBeach size={24} stroke={1.5} /> : <IconBuildingSkyscraper size={24} stroke={1.5} />))}
        </div>
      ))}
    </div>
  );
}

/** the nights that no place in this search has free */
const fullFor = (q: Search, known: NonNullable<Availability>) =>
  fullNights(byNorthToSouth.filter((p) => fits(p, q)).map((p) => known.taken[p.slug] ?? []));

function WhenCalendar({ q, onChange, known, months }: { q: Search; onChange: (q: Search) => void; known: NonNullable<Availability>; months: 1 | 2 }) {
  const taken = useMemo(() => fullFor(q, known), [known, q.where, q.guests]);
  return (
    <div className="cal">
      <StayCalendar today={known.today} taken={taken} checkIn={q.checkIn} checkOut={q.checkOut} months={months}
        onChange={(checkIn, checkOut) => onChange({ ...q, checkIn, checkOut })} />
    </div>
  );
}

function GuestStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="who">
      <p><strong>Guests</strong><span className="where__note">Up to {MOST_GUESTS} in one place</span></p>
      <div className="book__stepper">
        <button type="button" aria-label="One guest fewer" aria-disabled={value <= 1} onClick={() => { if (value > 1) onChange(value - 1); }}><IconMinus size={20} stroke={1.75} aria-hidden /></button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label="One guest more" aria-disabled={value >= MOST_GUESTS} onClick={() => { if (value < MOST_GUESTS) onChange(value + 1); }}><IconPlus size={20} stroke={1.75} aria-hidden /></button>
      </div>
    </div>
  );
}

export function StaySearch({ known, start, intro }: {
  known: Availability; intro: ReactNode;
  /** the search in the address */
  start: Search;
}) {
  const [draft, setDraft] = useState(start);
  const [asked, setAsked] = useState(start);
  const [open, setOpen] = useState<Part | null>(null);
  /** the sheet slides away with its last question still open, so nothing in it folds up on the way out */
  const [inSheet, setInSheet] = useState<Part | null>(null);
  if (open && open !== inSheet) setInSheet(open);
  /** a click opened the bar's first panel: only then does it grow from its question */
  const [grow, setGrow] = useState(false);
  const [away, setAway] = useState(false);
  const bar = useRef<HTMLFormElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const wide = useMatch('(min-width: 950px)');

  // a turned tablet can change from the sheet to the bar, or back: neither stays open behind the other
  useEffect(() => { setOpen(null); sheet.current?.close(); }, [wide]);

  // once a guest is done with Where or Guests, a check-in still waiting for its check-out goes if no place that fits has
  // that night: no later day could follow it. Not sooner, because the arrow keys pass over other places on the way.
  useEffect(() => {
    if (!known || open === 'where' || open === 'who') return;
    setDraft((q) => q.checkIn && !q.checkOut && fullFor(q, known).some((n) => n.checkIn === q.checkIn) ? { ...q, checkIn: undefined } : q);
  }, [open, known]);

  // the bar has left the screen: the header shows a short copy of it
  useEffect(() => {
    if (!bar.current) return;
    const io = new IntersectionObserver(([e]) => { setAway(!e.isIntersecting); if (!e.isIntersecting) setOpen(null); }, { rootMargin: '-84px 0px 0px' });
    io.observe(bar.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open || !wide) return;
    const outside = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(null); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      bar.current?.querySelector<HTMLElement>(`[data-part="${open}"]`)?.focus();
      setOpen(null);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open, wide]);

  /** opens a question and moves the focus to it, because the one that was open is gone */
  const ask = (part: Part) => {
    setGrow(false); setOpen(part);
    (wide ? bar : sheet).current?.querySelector<HTMLElement>(`[data-part="${part}"]`)?.focus({ preventScroll: true });
  };
  const search = (q: Search = draft) => {
    // a check-in without a check-out is not a search yet
    if (q.checkIn && !q.checkOut) { ask('when'); return; }
    setDraft(q); setAsked(q); setOpen(null); sheet.current?.close();
    // the address keeps the search for the way back from a place
    window.history.replaceState(null, '', `/${searchQuery(q)}`);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      const top = results.current?.getBoundingClientRect().top ?? 0;
      // only when the results start off the screen
      if (top < 0 || top > window.innerHeight * 0.6) results.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      // what the guest pressed can be gone with its panel
      if (document.activeElement === document.body) results.current?.focus({ preventScroll: true });
    });
  };

  const stay = stayOf(asked);
  const isFree = (p: Property) => !stay || !known || !(known.taken[p.slug] ?? []).some((t) => overlaps(stay, t));
  const fitting = byNorthToSouth.filter((p) => fits(p, asked));
  const found = fitting.filter(isFree);
  /** the most guests one place takes where this guest looks, for when nothing takes them all */
  const most = Math.max(...byNorthToSouth.filter((p) => fits(p, { ...asked, guests: 1 })).map((p) => p.guests));
  const filtered = !!asked.where || !!stay || asked.guests > 1;
  const summary = [whereText(asked.where), known && datesText(asked), guestsText(asked.guests)].filter(Boolean) as string[];

  const parts: Part[] = known ? ['where', 'when', 'who'] : ['where', 'who'];
  const label: Record<Part, string> = { where: 'Where', when: 'When', who: 'Guests' };
  const value: Record<Part, string> = { where: whereText(draft.where), when: datesText(draft), who: guestsText(draft.guests) };
  const segment = (part: Part, set: boolean) => (<>
    <button type="button" className="bar__part" data-part={part} data-set={set || undefined} aria-expanded={open === part}
      aria-controls={open === part ? `panel-${part}` : undefined} onClick={(e) => { setGrow(!open && e.detail > 0); setOpen(open === part ? null : part); }}>
      <span>{label[part]}</span><span className="bar__value">{value[part]}</span>
    </button>
    {open === part && wide && (
      <div className={`bar__panel bar__panel--${part}`} data-grow={grow || undefined} id={`panel-${part}`} role="group" aria-label={label[part]}>{body(part)}</div>
    )}
  </>);
  const body = (part: Part) => part === 'where'
    ? <WhereList value={draft.where} onChange={(where) => setDraft({ ...draft, where })}
        onPick={(where) => { setDraft({ ...draft, where }); ask(known ? 'when' : 'who'); }} />
    : part === 'who' ? <GuestStepper value={draft.guests} onChange={(guests) => setDraft({ ...draft, guests })} />
    : known && (
      <>
        <WhenCalendar q={draft} onChange={setDraft} known={known} months={wide ? 2 : 1} />
        <div className="when__foot">
          <CalendarKey />
          {wide && draft.checkIn && (
            <button type="button" className="book__text-button" onClick={() => { setDraft({ ...draft, checkIn: undefined, checkOut: undefined }); ask('when'); }}>Clear dates</button>
          )}
        </div>
      </>
    );
  // a question opens at the top of the sheet, not where the last one was scrolled to
  useEffect(() => { sheet.current?.querySelector('.sheet__parts')?.scrollTo({ top: 0 }); }, [open]);
  const openSheet = () => { setOpen('where'); sheet.current?.showModal(); };

  return (
    <>
      <div className="wrap finder">
        <form ref={bar} className="bar" role="search" aria-label="Find a place" data-open={open && wide ? '' : undefined}
          onSubmit={(e) => { e.preventDefault(); search(); }}
          onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
          {segment('where', !!draft.where)}
          {known && <><i aria-hidden="true" />{segment('when', !!draft.checkIn)}</>}
          <i aria-hidden="true" />
          {segment('who', draft.guests > 1)}
          <button type="submit" className="bar__go"><IconSearch size={20} stroke={2.25} aria-hidden /><span>Search</span></button>
        </form>
        <button type="button" className="pill" onClick={openSheet}>
          <IconSearch size={20} stroke={2.25} aria-hidden />
          <span><strong>{asked.where ? whereText(asked.where) : 'Find a place'}</strong><span className="where__note">{summary.slice(asked.where ? 1 : 0).join(', ')}</span></span>
        </button>
      </div>

      <button type="button" className="mini" data-shown={away || undefined} tabIndex={away ? 0 : -1} aria-hidden={!away}
        onClick={() => { window.scrollTo({ top: 0 }); setGrow(false); setOpen('where'); requestAnimationFrame(() => bar.current?.querySelector<HTMLElement>('[data-part="where"]')?.focus({ preventScroll: true })); }}>
        <span className="vh">Change the search: </span>
        {summary.map((s) => <span key={s} className="mini__part">{s}</span>)}
        <span className="mini__go"><IconSearch size={16} stroke={2.5} aria-hidden /></span>
      </button>

      <dialog ref={sheet} className="sheet" aria-label="Find a place" onClose={(e) => { if (!e.currentTarget.open) setOpen(null); }}>
        <div className="sheet__top">
          <button type="button" className="gallery__btn" aria-label="Close" onClick={() => sheet.current?.close()}><IconX size={20} stroke={1.75} aria-hidden /></button>
        </div>
        <div className="sheet__parts">
          {parts.map((part) => (
            <section key={part} className="sheet__part" data-open={inSheet === part || undefined}>
              <h2><button type="button" data-part={part} aria-expanded={inSheet === part} onClick={() => setOpen(part)}><span>{label[part]}</span><span className="bar__value">{value[part]}</span></button></h2>
              {inSheet === part && !wide && <div className="sheet__body">{body(part)}</div>}
            </section>
          ))}
        </div>
        <div className="sheet__foot">
          <button type="button" className="book__text-button" onClick={() => { setDraft(ANY); setOpen('where'); }}>Clear all</button>
          <button type="button" className="btn" onClick={() => search()}><span className="sheet__go"><IconSearch size={20} stroke={2.25} aria-hidden />Search</span></button>
        </div>
      </dialog>

      <div className="wrap stays" id="places" ref={results} tabIndex={-1}>
        <div className="stays__head">
          {intro}
          <div className="stays__count">
            <p role="status">
              {filtered ? `${places(found.length)}${stay ? ' free' : ''}: ${summary.filter((x) => x !== 'Anywhere' && x !== 'Any dates').join(', ')}`
                : islands.map((i) => `${byNorthToSouth.filter((p) => p.island === i).length} in ${i}`).join(', ')}
            </p>
            {filtered && <button type="button" className="book__text-button" onClick={() => search(ANY)}>Show all places</button>}
          </div>
        </div>
        {found.length ? (
          <ul className="stays__grid">{found.map((p, i) => <StayCard key={p.slug} p={p} search={asked} first={i === 0} />)}</ul>
        ) : (
          <div className="stays__none">
            <h2>{fitting.length ? 'Nothing is free for this search' : `Up to ${guestsText(most)} in ${whereText(asked.where)}`}</h2>
            <p>{fitting.length ? `Try ${['other dates', asked.guests > 1 && 'fewer guests', asked.where && 'another place'].filter(Boolean).join(', ').replace(/, (?!.*, )/, ' or ')}.` : 'Choose fewer guests, or search anywhere.'}</p>
          </div>
        )}
      </div>
    </>
  );
}
