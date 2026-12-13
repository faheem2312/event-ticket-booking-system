import {
  ArrowUpDown,
  Building2,
  CalendarDays,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Ticket,
  Users,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client';
import { AutocompleteInput } from '../components/AutocompleteInput';
import { BookingModal } from '../components/BookingModal';
import { EventCard, resolveEventImage } from '../components/EventCard';
import { EventItem, EventSearchFilters } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

const INITIAL_FILTERS: EventSearchFilters = {
  name: '',
  city: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const QUICK_CATEGORIES = [
  { label: 'All Events', value: '' },
  { label: 'Concerts', value: 'concert' },
  { label: 'Conferences', value: 'conference' },
  { label: 'Sports', value: 'sports' },
  { label: 'Theatre', value: 'theatre' },
];

type SortOption = 'date-asc' | 'price-asc' | 'price-desc' | 'seats-desc';

const CATEGORY_TAGLINES: Record<string, string> = {
  concert: 'An unforgettable night of live music, energy, and immersive stage visuals.',
  conference: 'Keynotes, live demos, and deep-dive conversations with industry builders.',
  sports: 'High-stakes stadium action, electric crowd atmosphere, and championship moments.',
  theatre: 'Live stage craft, storytelling, and unforgettable performances up close.',
};

const CATEGORY_PROMO_HEADLINES: Record<string, string> = {
  concert: 'Feel the Music.',
  conference: 'Build the Future.',
  sports: 'Feel the Roar.',
  theatre: 'Own the Stage.',
};

function getSpotlightPromoHeadline(event: EventItem): string {
  return CATEGORY_PROMO_HEADLINES[event.category.toLowerCase()] ?? 'Feel the Moment.';
}

function getSpotlightTagline(event: EventItem): string {
  return (
    CATEGORY_TAGLINES[event.category.toLowerCase()] ??
    'Discover live experiences crafted to bring people together.'
  );
}

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchFilters>(INITIAL_FILTERS);
  const [nameSuggestions, setNameSuggestions] = useState<string[]>([]);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [venueSuggestions, setVenueSuggestions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const lastFetchedNameRef = useRef('');

  const runFetch = useCallback(async (nextFilters: EventSearchFilters) => {
    lastFetchedNameRef.current = (nextFilters.name ?? '').trim();
    setLoading(true);
    setError(null);
    try {
      const hasFilters = Object.values(nextFilters).some((v) => v && v.trim() !== '');
      const res = hasFilters ? await api.searchEvents(nextFilters) : await api.listEvents();
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load upcoming events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runFetch(INITIAL_FILTERS);
  }, [runFetch]);

  useEffect(() => {
    const currentName = (filters.name ?? '').trim();
    if (currentName === lastFetchedNameRef.current) return;
    const timer = setTimeout(() => {
      runFetch(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, runFetch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .getEventSuggestions(filters.name ?? '', filters.city ?? '')
        .then((res) => setNameSuggestions(res.events))
        .catch(() => setNameSuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters.name, filters.city]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .getEventSuggestions(filters.city ?? '')
        .then((res) => setCitySuggestions(res.cities))
        .catch(() => setCitySuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters.city]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .getEventSuggestions(filters.venue ?? '', filters.city ?? '')
        .then((res) => setVenueSuggestions(res.venues))
        .catch(() => setVenueSuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters.venue, filters.city]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    runFetch(filters);
  }

  function selectFilterField(key: 'name' | 'city' | 'venue' | 'category', value: string) {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    runFetch(updated);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    setSortBy('date-asc');
    runFetch(INITIAL_FILTERS);
  }

  async function handleConfirmBooking(eventId: string, tickets: number) {
    await api.bookTickets(eventId, tickets);
    setBanner(`Booking confirmed! ${tickets} ticket${tickets > 1 ? 's' : ''} added to My Bookings.`);
    await runFetch(filters);
  }

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    copy.sort((a, b) => {
      if (sortBy === 'price-asc') return a.ticketPrice - b.ticketPrice;
      if (sortBy === 'price-desc') return b.ticketPrice - a.ticketPrice;
      if (sortBy === 'seats-desc') return b.seatsAvailable - a.seatsAvailable;
      return new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
    });
    return copy;
  }, [events, sortBy]);

  const spotlightEvent = useMemo(
    () => events.find((ev) => ev.seatsAvailable > 0 && !isEventStarted(ev.eventDate)) ?? null,
    [events],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Immersive Cinematic Hero Poster */}
      {spotlightEvent && (
        <section className="relative mb-8 min-h-[272px] overflow-hidden rounded-[24px] border border-[#303030] bg-[#161616] shadow-2xl shadow-black/60">
          <img
            src={resolveEventImage(spotlightEvent)}
            alt={spotlightEvent.name}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
          {/* Layered depth overlays: dark readability on left, subtle lime accent on right */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101010]/90 via-[#101010]/55 to-[#101010]/20" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/80 via-transparent to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_35%,rgba(198,241,53,0.16),transparent_48%)]" />

          <div className="relative grid min-h-[272px] grid-cols-1 gap-6 p-6 sm:p-9 lg:grid-cols-[65fr_35fr] lg:items-end lg:gap-8 lg:p-10">
            {/* 65%: Event Story, Title & Metadata Chips */}
            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <span className="inline-flex items-center rounded-full border border-[#C6F135]/40 bg-black/65 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C6F135] backdrop-blur-md">
                  Featured Event
                </span>

                <p className="featured-event-title text-2xl text-[#C6F135] sm:text-3xl">
                  {getSpotlightPromoHeadline(spotlightEvent)}
                </p>

                <h1 className="font-heading text-[32px] font-extrabold leading-[1.08] text-white sm:text-[38px] lg:text-[40px]">
                  {spotlightEvent.name}
                </h1>

                <p className="max-w-xl text-[15px] leading-relaxed text-zinc-200/90">
                  {getSpotlightTagline(spotlightEvent)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[13px] font-medium text-zinc-100 backdrop-blur-md tabular-nums">
                  <CalendarDays className="h-4 w-4 text-[#C6F135]" />
                  {formatEventDate(spotlightEvent.eventDate)}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[13px] font-medium text-zinc-100 backdrop-blur-md">
                  <MapPin className="h-4 w-4 text-[#C6F135]" />
                  {spotlightEvent.venue}
                </span>
              </div>
            </div>

            {/* 35%: Unified Pricing, Availability & Booking CTA */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-black/55 p-5 backdrop-blur-md lg:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3 lg:flex-col lg:items-start lg:gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#A3A3A3]">
                    Starting from
                  </p>
                  <p className="price mt-1 font-heading text-[34px] font-extrabold leading-none text-white sm:text-[38px]">
                    {formatCurrency(spotlightEvent.ticketPrice)}
                  </p>
                </div>

                <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#22C55E] tabular-nums">
                  <Users className="h-4 w-4 text-[#22C55E]" />
                  {spotlightEvent.seatsAvailable} seats available
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvent(spotlightEvent)}
                className="inline-flex h-[58px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6F135] px-6 text-[15px] font-[650] text-[#101010] shadow-lg shadow-[#C6F135]/20 transition hover:bg-[#d4f755] active:scale-[0.99]"
              >
                <Ticket className="h-5 w-5" />
                Book Tickets
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Search & Discovery Controls */}
      <section className="mb-10 rounded-3xl border border-[#303030] bg-[#202020] p-5 shadow-xl shadow-black/40 sm:p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <AutocompleteInput
              ariaLabel="Event name"
              placeholder="Search events"
              value={filters.name ?? ''}
              onChange={(val) => setFilters((f) => ({ ...f, name: val }))}
              onSelect={(val) => selectFilterField('name', val)}
              suggestions={nameSuggestions}
              icon={<Search className="h-4 w-4 text-[#C6F135]" />}
              emptyText="No matching events"
            />

            <AutocompleteInput
              ariaLabel="City"
              placeholder="City"
              value={filters.city ?? ''}
              onChange={(val) => setFilters((f) => ({ ...f, city: val }))}
              onSelect={(val) => selectFilterField('city', val)}
              suggestions={citySuggestions}
              icon={<MapPin className="h-4 w-4 text-[#C6F135]" />}
              emptyText="No matching cities"
            />

            <AutocompleteInput
              ariaLabel="Venue"
              placeholder="Venue"
              value={filters.venue ?? ''}
              onChange={(val) => setFilters((f) => ({ ...f, venue: val }))}
              onSelect={(val) => selectFilterField('venue', val)}
              suggestions={venueSuggestions}
              icon={<Building2 className="h-4 w-4 text-[#C6F135]" />}
              emptyText="No matching venues"
            />

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#A3A3A3]" />
              <select
                aria-label="Sort events"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-[44px] w-full rounded-xl border border-[#303030] bg-[#141414] py-2.5 pl-10 pr-3 text-sm font-semibold text-white transition focus:border-[#C6F135] focus:bg-[#101010] focus:outline-none"
              >
                <option value="date-asc">Sort: Soonest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="seats-desc">Most Seats Available</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#C6F135] px-4 text-[15px] font-[650] text-[#101010] transition hover:bg-[#d4f755]"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced((s) => !s)}
                aria-expanded={showAdvanced}
                title="Date and price range filters"
                className={`inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border text-sm transition ${
                  showAdvanced
                    ? 'border-[#C6F135] bg-[#C6F135]/15 text-[#C6F135]'
                    : 'border-[#303030] bg-[#141414] text-[#A3A3A3] hover:border-[#454545] hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset filters"
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border border-[#303030] bg-[#141414] text-sm text-[#A3A3A3] transition hover:border-[#454545] hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#303030] bg-[#141414] p-4 sm:grid-cols-2 lg:grid-cols-4">
              {([
                { label: 'From Date', key: 'startDate' },
                { label: 'To Date', key: 'endDate' },
              ] as const).map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                    {label}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type="date"
                      aria-label={label}
                      value={filters[key] ?? ''}
                      onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
                      className="date-input-lime h-[42px] w-full rounded-xl border border-[#303030] bg-[#101010] px-3 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                    />
                    <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6F135]" />
                  </div>
                </div>
              ))}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                  Min Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={filters.minPrice ?? ''}
                  onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                  className="mt-1.5 h-[42px] w-full rounded-xl border border-[#303030] bg-[#101010] px-3 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                  Max Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="5000"
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                  className="mt-1.5 h-[42px] w-full rounded-xl border border-[#303030] bg-[#101010] px-3 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-3 border-t border-[#2E2E2E] pt-3.5 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
            <div className="hidden md:block" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-center gap-2">
              {QUICK_CATEGORIES.map((cat) => {
                const active = (filters.category ?? '') === cat.value;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => selectFilterField('category', cat.value)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-[#C6F135]/50 bg-[#C6F135]/15 text-[#C6F135]'
                        : 'border-[#303030] bg-[#141414] text-[#A3A3A3] hover:border-[#454545] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-[#A3A3A3] md:justify-self-end">
              Showing <span className="font-extrabold text-white">{sortedEvents.length}</span> event
              {sortedEvents.length === 1 ? '' : 's'}
            </p>
          </div>
        </form>
      </section>

      {banner && (
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#22C55E]">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            {banner}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-bold underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-[24px] font-bold text-white sm:text-[28px]">
          Upcoming Experiences
        </h2>
        <p className="featured-event-title text-base text-[#C6F135]">
          Discover. Experience. Repeat.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl border border-[#303030] bg-[#202020]"
            />
          ))}
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#333333] bg-[#202020] px-6 py-16 text-center">
          <p className="text-lg font-bold text-white">No events match your criteria</p>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Try resetting your filters or exploring another city/category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </main>
  );
}
