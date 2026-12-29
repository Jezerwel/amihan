'use client';

// The home page's search bar and the seven places it finds. It asks what a guest knows first: where, when and how many.
// Dates are only offered when this site knows which nights are free (the Direct channel); without it, the bar asks for
// the place and the guests. On a small screen the bar is one button that opens a sheet with the same three questions.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { IconBuildingSkyscraper, IconBeach, IconMapPin, IconMinus, IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import { StayCard } from '@/components/StayCard';
import { byNorthToSouth, islands, whereOf } from '@/components/places';
import { addDays, formatDate, formatShort, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import { bookingWindow, nightsList, overlaps, type Stay } from '@/lib/booking/rules';
import { useMatch } from '@/lib/use-match';
import { type Property } from '@/lib/site';

/** what the site knows about free nights; null while the Direct channel is off */
export type Availability = { today: IsoDate; taken: Record<string, Stay[]> } | null;
type Query = { where: string; checkIn?: IsoDate; checkOut?: IsoDate; guests: number };
type Part = 'where' | 'when' | 'who';

const ANY: Query = { where: '', guests: 1 };
const MOST_GUESTS = Math.max(...byNorthToSouth.map((p) => p.guests));
const places = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;
const guestsText = (n: number) => `${n} ${n === 1 ? 'guest' : 'guests'}`;
const isIn = (p: Property, where: string) => !where || p.island === where || p.slug === where;
const whereText = (where: string) => {
  const p = byNorthToSouth.find((x) => x.slug === where);
  return p ? whereOf(p) : where || 'Anywhere';
};
const datesText = (q: Query) =>
  !q.checkIn ? 'Any dates' : q.checkOut ? `${formatShort(q.checkIn)} to ${formatShort(q.checkOut)}` : `${formatShort(q.checkIn)}, add check-out`;
const stayOf = (q: Query): Stay | null => (q.checkIn && q.checkOut ? { checkIn: q.checkIn, checkOut: q.checkOut } : null);

function WhereList({ value, onPick, name }: { value: string; onPick: (where: string) => void; name: string }) {
  const row = (id: string, title: string, note: string, icon: ReactNode) => (
    <label key={id} className="where__row">
      <input type="radio" name={name} checked={value === id} onChange={() => onPick(id)} onClick={() => value === id && onPick(id)} />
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

function WhenCalendar({ q, onChange, known, months }: { q: Query; onChange: (q: Query) => void; known: NonNullable<Availability>; months: 1 | 2 }) {
  const { firstCheckIn, lastCheckOut } = bookingWindow(known.today);
  const [over, setOver] = useState<IsoDate>();
  /** nights no place that fits the search has free */
  const full = useMemo(() => {
    const fits = byNorthToSouth.filter((p) => isIn(p, q.where) && p.guests >= q.guests);
    const [first, ...rest] = fits.map((p) => new Set((known.taken[p.slug] ?? []).flatMap(nightsList)));
    return new Set([...(first ?? [])].filter((d) => rest.every((s) => s.has(d))));
  }, [known, q.where, q.guests]);
  const choosingOut = !!q.checkIn && !q.checkOut;
  /** the first night after check-in that nobody has free is the last day a stay can end */
  const limit = useMemo(() => {
    let d = q.checkIn ?? firstCheckIn;
    while (d < lastCheckOut && !full.has(d)) d = addDays(d, 1);
    return d;
  }, [q.checkIn, full, firstCheckIn, lastCheckOut]);
  const canStart = (d: IsoDate) => d >= firstCheckIn && d < lastCheckOut && !full.has(d);
  const pick = (d: IsoDate) => {
    if (choosingOut && d > q.checkIn! && d <= limit) onChange({ ...q, checkOut: d });
    else if (canStart(d)) onChange({ ...q, checkIn: d, checkOut: undefined });
  };
  return (
    <div className="cal">
      <DayPicker mode="range" numberOfMonths={months} pagedNavigation fixedWeeks weekStartsOn={1}
        today={toLocalDate(known.today)} startMonth={toLocalDate(firstCheckIn)} endMonth={toLocalDate(lastCheckOut)}
        defaultMonth={toLocalDate(q.checkIn ?? firstCheckIn)}
        selected={q.checkIn ? { from: toLocalDate(q.checkIn), to: q.checkOut && toLocalDate(q.checkOut) } : undefined}
        onSelect={(_, day) => pick(fromLocalDate(day))}
        disabled={(date: Date) => { const d = fromLocalDate(date); return choosingOut && d > q.checkIn! ? d > limit : !canStart(d); }}
        onDayMouseEnter={(d) => setOver(fromLocalDate(d))} onDayMouseLeave={() => setOver(undefined)}
        onDayFocus={(d) => setOver(fromLocalDate(d))} onDayBlur={() => setOver(undefined)}
        modifiers={{
          start: (date: Date) => choosingOut && fromLocalDate(date) === q.checkIn,
          taken: (date: Date) => { const d = fromLocalDate(date); return full.has(d) && !(choosingOut && d === limit) && d !== q.checkOut; },
          preview: (date: Date) => { const d = fromLocalDate(date); return choosingOut && !!over && over <= limit && d > q.checkIn! && d <= over; },
        }}
        modifiersClassNames={{ start: 'rdp-start', taken: 'rdp-taken', preview: 'rdp-preview' }}
        labels={{ labelDayButton: (date, m) => `${m.today ? 'Today, ' : ''}${formatDate(fromLocalDate(date))}${m.selected ? ', chosen' : ''}${m.taken ? ', unavailable' : ''}` }}
      />
      <ul className="book__key">
        <li><span className="book__swatch book__swatch--taken" aria-hidden="true">8</span> Unavailable</li>
        <li><span className="book__swatch book__swatch--chosen" aria-hidden="true">8</span> Your stay</li>
      </ul>
    </div>
  );
}

function GuestStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="who">
      <p><strong>Guests</strong><span className="where__note">Up to {MOST_GUESTS} in one place</span></p>
      <div className="book__stepper">
        <button type="button" aria-label="One guest fewer" disabled={value <= 1} onClick={() => onChange(value - 1)}><IconMinus size={20} stroke={1.75} aria-hidden /></button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label="One guest more" disabled={value >= MOST_GUESTS} onClick={() => onChange(value + 1)}><IconPlus size={20} stroke={1.75} aria-hidden /></button>
      </div>
    </div>
  );
}

export function StaySearch({ known, intro }: { known: Availability; intro: ReactNode }) {
  const [draft, setDraft] = useState<Query>(ANY);
  const [asked, setAsked] = useState<Query>(ANY);
  const [open, setOpen] = useState<Part | null>(null);
  const [away, setAway] = useState(false);
  const bar = useRef<HTMLFormElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const wide = useMatch('(min-width: 950px)');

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

  const search = (q: Query = draft) => {
    // a check-in without a check-out is not a search yet
    const whole = stayOf(q) ? q : { ...q, checkIn: undefined, checkOut: undefined };
    if (q.checkIn && !q.checkOut) { setOpen('when'); return; }
    setDraft(whole); setAsked(whole); setOpen(null); sheet.current?.close();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      const top = results.current?.getBoundingClientRect().top ?? 0;
      // only when the results start off the screen
      if (top < 0 || top > window.innerHeight * 0.6) results.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    });
  };
  const pickWhere = (where: string) => { setDraft({ ...draft, where }); setOpen(known ? 'when' : 'who'); };

  const stay = stayOf(asked);
  const isFree = (p: Property) => !stay || !known || !(known.taken[p.slug] ?? []).some((t) => overlaps(stay, t));
  const found = byNorthToSouth.filter((p) => isIn(p, asked.where) && p.guests >= asked.guests && isFree(p));
  const filtered = !!asked.where || !!stay || asked.guests > 1;
  const summary = [whereText(asked.where), known && datesText(asked), guestsText(asked.guests)].filter(Boolean) as string[];

  const segment = (part: Part, label: string, value: string, set: boolean) => (
    <button type="button" className="bar__part" data-part={part} data-set={set || undefined} aria-expanded={open === part}
      aria-controls={open === part ? `panel-${part}` : undefined} onClick={() => setOpen(open === part ? null : part)}>
      <span>{label}</span><span className="bar__value">{value}</span>
    </button>
  );
  const panels: Record<Part, ReactNode> = {
    where: <WhereList name="where-bar" value={draft.where} onPick={pickWhere} />,
    when: known && <WhenCalendar q={draft} onChange={setDraft} known={known} months={2} />,
    who: <GuestStepper value={draft.guests} onChange={(guests) => setDraft({ ...draft, guests })} />,
  };
  const parts: Part[] = known ? ['where', 'when', 'who'] : ['where', 'who'];
  const label: Record<Part, string> = { where: 'Where', when: 'When', who: 'Guests' };
  const value: Record<Part, string> = { where: whereText(draft.where), when: datesText(draft), who: guestsText(draft.guests) };
  // a question opens at the top of the sheet, not where the last one was scrolled to
  useEffect(() => { sheet.current?.querySelector('.sheet__parts')?.scrollTo({ top: 0 }); }, [open]);
  const openSheet = () => { setOpen('where'); sheet.current?.showModal(); };

  return (
    <>
      <div className="wrap finder">
        <form ref={bar} className="bar" role="search" aria-label="Find a place" data-open={open && wide ? '' : undefined} onSubmit={(e) => { e.preventDefault(); search(); }}>
          {segment('where', 'Where', whereText(draft.where), !!draft.where)}
          {known && <>
            <i aria-hidden="true" />
            {segment('when', 'When', datesText(draft), !!draft.checkIn)}
          </>}
          <i aria-hidden="true" />
          {segment('who', 'Guests', guestsText(draft.guests), draft.guests > 1)}
          <button type="submit" className="bar__go"><IconSearch size={20} stroke={2.25} aria-hidden /><span>Search</span></button>
          {open && wide && (
            <div className={`bar__panel bar__panel--${open}`} id={`panel-${open}`} role="group" aria-label={label[open]}>{panels[open]}</div>
          )}
        </form>
        <button type="button" className="pill" onClick={openSheet}>
          <IconSearch size={20} stroke={2.25} aria-hidden />
          <span><strong>{asked.where ? whereText(asked.where) : 'Find a place'}</strong><span className="where__note">{summary.slice(asked.where ? 1 : 0).join(', ')}</span></span>
        </button>
      </div>

      <button type="button" className="mini" data-shown={away || undefined} tabIndex={away ? 0 : -1} aria-hidden={!away}
        onClick={() => { window.scrollTo({ top: 0 }); setOpen('where'); requestAnimationFrame(() => bar.current?.querySelector<HTMLElement>('[data-part="where"]')?.focus({ preventScroll: true })); }}>
        <span className="vh">Change the search: </span>
        {summary.map((s) => <span key={s} className="mini__part">{s}</span>)}
        <span className="mini__go"><IconSearch size={16} stroke={2.5} aria-hidden /></span>
      </button>

      <dialog ref={sheet} className="sheet" aria-label="Find a place" onClose={() => setOpen(null)}>
        <div className="sheet__top">
          <button type="button" className="gallery__btn" aria-label="Close" onClick={() => sheet.current?.close()}><IconX size={20} stroke={1.75} aria-hidden /></button>
        </div>
        <div className="sheet__parts">
          {parts.map((part) => (
            <section key={part} className="sheet__part" data-open={open === part || undefined}>
              <h2><button type="button" aria-expanded={open === part} onClick={() => setOpen(part)}><span>{label[part]}</span><span className="bar__value">{value[part]}</span></button></h2>
              {open === part && !wide && (
                <div className="sheet__body">
                  {part === 'where' && <WhereList name="where-sheet" value={draft.where} onPick={pickWhere} />}
                  {part === 'when' && known && <WhenCalendar q={draft} onChange={setDraft} known={known} months={1} />}
                  {part === 'who' && <GuestStepper value={draft.guests} onChange={(guests) => setDraft({ ...draft, guests })} />}
                </div>
              )}
            </section>
          ))}
        </div>
        <div className="sheet__foot">
          <button type="button" className="book__text-button" onClick={() => { setDraft(ANY); setOpen('where'); }}>Clear all</button>
          <button type="button" className="btn" onClick={() => search()}><span className="sheet__go"><IconSearch size={20} stroke={2.25} aria-hidden />Search</span></button>
        </div>
      </dialog>

      <div className="wrap stays" id="places" ref={results}>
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
          <ul className="stays__grid">{found.map((p) => <StayCard key={p.slug} p={p} stay={stay} guests={asked.guests} />)}</ul>
        ) : (
          <div className="stays__none">
            <h2>{stay ? 'Nothing is free for this search' : `No place there takes ${guestsText(asked.guests)}`}</h2>
            <p>{stay ? 'Please try other dates, or look anywhere.' : 'Please choose fewer guests, or look anywhere.'}</p>
          </div>
        )}
      </div>
    </>
  );
}
