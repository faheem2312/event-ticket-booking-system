import {
  CalendarDays,
  Flame,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const CATEGORY_PILLS: Record<string, string> = {
  concert: 'bg-[#C6F135]/15 text-[#C6F135] border-[#C6F135]/30',
  conference: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  sports: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
  theatre: 'bg-pink-400/15 text-pink-300 border-pink-400/30',
};

export const EVENT_CODE_FALLBACK_IMAGES: Record<string, string> = {
  'CONC-2027-01': '/images/events/concert-synthwave.jpg',
  'CONF-2027-02': '/images/events/conference-craft.jpg',
  'SPRT-2027-03': '/images/events/sports-football.jpg',
  'THTR-2027-04': '/images/events/theatre-opera.jpg',
  'CONC-2027-05': '/images/events/concert-acoustic.jpg',
  'CONC-2027-06': '/images/events/concert-arena-tour.jpg',
  'THTR-2027-07': '/images/events/theatre-comedy.jpg',
  'CONC-2027-08': '/images/events/concert-capital-bass.jpg',
  'CONF-2027-09': '/images/events/conference-ai.jpg',
  'CONF-2027-10': '/images/events/conference-bengaluru.jpg',
  'CONC-2027-11': '/images/events/concert-indie-rock.jpg',
  'SPRT-2027-12': '/images/events/sports-kabaddi.jpg',
  'CONC-2027-13': '/images/events/concert-carnatic-fusion.jpg',
  'SPRT-2027-14': '/images/events/sports-cricket.jpg',
  'THTR-2027-15': '/images/events/theatre-jaipur-heritage.jpg',
  'CONC-2027-16': '/images/events/concert-backwater-kochi.jpg',
};

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  concert: '/images/events/concert-synthwave.jpg',
  conference: '/images/events/conference-craft.jpg',
  sports: '/images/events/sports-football.jpg',
  theatre: '/images/events/theatre-opera.jpg',
};

export function resolveEventImage(event: EventItem): string {
  if (event.imageUrl && event.imageUrl.trim()) {
    return event.imageUrl;
  }
  return (
    EVENT_CODE_FALLBACK_IMAGES[event.eventCode] ??
    CATEGORY_FALLBACK_IMAGES[event.category.toLowerCase()] ??
    '/images/events/concert-synthwave.jpg'
  );
}

function formatDateChip(isoDate: string): { day: string; month: string } {
  const date = new Date(isoDate);
  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
  };
}

export function EventCard({ event, onBook }: EventCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const preferredSrc = resolveEventImage(event);
  const fallbackSrc =
    CATEGORY_FALLBACK_IMAGES[event.category.toLowerCase()] ??
    '/images/events/concert-synthwave.jpg';
  const imgSrc = failedSrc === preferredSrc ? fallbackSrc : preferredSrc;

  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable <= 0;
  const fastFilling = !started && !soldOut && event.seatsAvailable <= 15;
  const disabled = started || soldOut;

  const pillClass =
    CATEGORY_PILLS[event.category.toLowerCase()] ??
    'bg-[#C6F135]/15 text-[#C6F135] border-[#C6F135]/30';
  const chip = formatDateChip(event.eventDate);

  const buttonLabel = started ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#303030] bg-[#202020] shadow-xl shadow-black/40 transition duration-200 hover:-translate-y-1 hover:border-[#C6F135]/60 hover:bg-[#242424]">
      <div>
        {/* Event Poster Image + Dark Scrim Overlay */}
        <div className="relative h-44 overflow-hidden bg-[#141414]">
          <img
            src={imgSrc}
            alt={event.name}
            loading="lazy"
            onError={() => {
              if (failedSrc !== preferredSrc) {
                setFailedSrc(preferredSrc);
              }
            }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#202020] via-black/35 to-black/45" />

          <div className="absolute inset-x-4 top-3.5 flex items-start justify-between gap-2">
            <span className="booking-number rounded-md border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-white backdrop-blur-sm">
              {event.eventCode}
            </span>

            <div className="flex flex-col items-center rounded-xl bg-[#C6F135] px-2.5 py-1 text-center text-[#101010] shadow-md tabular-nums">
              <span className="text-[14px] font-bold leading-none">{chip.day}</span>
              <span className="mt-0.5 text-[10px] font-bold tracking-wider">
                {chip.month}
              </span>
            </div>
          </div>

          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            {soldOut ? (
              <span className="inline-flex items-center rounded-full border border-red-400/50 bg-red-600/85 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                Sold Out
              </span>
            ) : started ? (
              <span className="inline-flex items-center rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                Started
              </span>
            ) : fastFilling ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#101010] shadow">
                <Flame className="h-3 w-3" />
                Fast Filling
              </span>
            ) : null}
          </div>
        </div>

        {/* Card content */}
        <div className="p-5 pb-3 pt-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${pillClass}`}
          >
            {event.category}
          </span>

          <h3 className="mt-2.5 line-clamp-2 font-heading text-[21px] font-bold leading-snug text-white transition group-hover:text-[#C6F135]">
            {event.name}
          </h3>

          <dl className="mt-3.5 space-y-2 text-[13px] font-normal text-[#A3A3A3]">
            <div className="flex items-center gap-2 tabular-nums">
              <CalendarDays className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <dd>{formatEventDate(event.eventDate)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <dd className="truncate">{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <Users className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <dd>
                {soldOut ? (
                  <span className="font-semibold text-red-400">0 seats left</span>
                ) : fastFilling ? (
                  <span className="font-semibold text-amber-300">
                    Only {event.seatsAvailable} seats left
                  </span>
                ) : (
                  <span className="font-medium text-[#22C55E]">
                    {event.seatsAvailable} seats available
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mx-5 mb-5 mt-3 flex items-center justify-between border-t border-[#2E2E2E] pt-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Starts at
          </p>
          <p className="price mt-0.5 font-heading text-[28px] font-extrabold leading-none text-white">
            {formatCurrency(event.ticketPrice)}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[15px] font-[650] transition ${
            disabled
              ? 'cursor-not-allowed border border-[#323232] bg-[#161616] text-[#666666]'
              : 'bg-[#C6F135] text-[#101010] shadow-md shadow-[#C6F135]/15 hover:bg-[#d4f755] active:scale-[0.98]'
          }`}
        >
          <Ticket className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
