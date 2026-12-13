import {
  ArrowUpDown,
  Building2,
  CalendarDays,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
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

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchFilters>(INITIAL_FILTERS);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [venueSuggestions, setVenueSuggestions] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const runFetch = useCallback(async (nextFilters: EventSearchFilters) => {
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

  // Debounced live city autocomplete from PostgreSQL pg_trgm endpoint
  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .getEventSuggestions(filters.city ?? '')
        .then((res) => setCitySuggestions(res.cities))
        .catch(() => setCitySuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters.city]);

  // Debounced live venue autocomplete, scoped by selected city when provided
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

  function handleCategoryChip(categoryValue: string) {
    const updated = { ...filters, category: categoryValue };
    setFilters(updated);
    runFetch(updated);
  }

  function handleCitySelect(cityValue: string) {
    const updated = { ...filters, city: cityValue };
    setFilters(updated);
    runFetch(updated);
  }

  function handleVenueSelect(venueValue: string) {
    const updated = { ...filters, venue: venueValue };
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
      <section className="mb-7 rounded-3xl border border-[#2C2C2C] bg-[#202020] shadow-xl">
        {spotlightEvent && (
          <div className="relative overflow-hidden rounded-t-3xl border-b border-[#2C2C2C] bg-[#141414] px-6 py-7 sm:px-8">
            <img
              src={resolveEventImage(spotlightEvent)}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/90 to-[#182208]/75" />

            <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6F135]/30 bg-[#C6F135]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#C6F135]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Featured Drop
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {spotlightEvent.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#A3A3A3]">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-[#C6F135]" />
                    {formatEventDate(spotlightEvent.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#C6F135]" />
                    {spotlightEvent.venue}
                  </span>
                  <span className="font-bold text-[#22C55E]">
                    {spotlightEvent.seatsAvailable} seats left
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-left lg:text-right">
                  <p className="text-xs uppercase tracking-wider text-[#A3A3A3]">Tickets from</p>
                  <p className="text-2xl font-extrabold text-white">
                    {formatCurrency(spotlightEvent.ticketPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(spotlightEvent)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C6F135] px-5 py-3 text-sm font-extrabold text-[#101010] shadow-lg shadow-[#C6F135]/20 transition hover:bg-[#d4f755]"
                >
                  <Ticket className="h-4 w-4" />
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSearch} className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <input
              type="text"
              placeholder="Search events by name..."
              value={filters.name ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
              className="rounded-xl border border-[#323232] bg-[#101010] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6B6B6B] focus:border-[#C6F135] focus:outline-none"
            />

            <AutocompleteInput
              ariaLabel="City"
              placeholder="City (e.g. Mumbai, Delhi...)"
              value={filters.city ?? ''}
              onChange={(val) => setFilters((f) => ({ ...f, city: val }))}
              onSelect={handleCitySelect}
              suggestions={citySuggestions}
              icon={<MapPin className="h-4 w-4 text-[#C6F135]" />}
              emptyText="No matching cities"
            />

            <AutocompleteInput
              ariaLabel="Venue"
              placeholder="Venue (type to suggest...)"
              value={filters.venue ?? ''}
              onChange={(val) => setFilters((f) => ({ ...f, venue: val }))}
              onSelect={handleVenueSelect}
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
                className="w-full rounded-xl border border-[#323232] bg-[#101010] py-2.5 pl-10 pr-3 text-sm font-semibold text-white focus:border-[#C6F135] focus:outline-none"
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
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C6F135] px-4 py-2.5 text-sm font-extrabold text-[#101010] transition hover:bg-[#d4f755]"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced((s) => !s)}
                title="Date and price range filters"
                className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                  showAdvanced
                    ? 'border-[#C6F135] bg-[#C6F135]/15 text-[#C6F135]'
                    : 'border-[#323232] bg-[#101010] text-[#A3A3A3] hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset filters"
                className="rounded-xl border border-[#323232] bg-[#101010] px-3 py-2.5 text-sm text-[#A3A3A3] hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#2C2C2C] bg-[#161616] p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.startDate ?? ''}
                  onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.endDate ?? ''}
                  onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                />
              </div>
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
                  className="mt-1 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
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
                  className="mt-1 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2C2C2C] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_CATEGORIES.map((cat) => {
                const active = (filters.category ?? '') === cat.value;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => handleCategoryChip(cat.value)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[#C6F135] text-[#101010]'
                        : 'border border-[#323232] bg-[#161616] text-[#A3A3A3] hover:border-[#C6F135]/60 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-[#A3A3A3]">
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

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl border border-[#2C2C2C] bg-[#202020]"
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
