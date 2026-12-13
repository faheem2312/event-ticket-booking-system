import {
  CalendarDays,
  Flame,
  MapPin,
  Mic2,
  Music2,
  Theater,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const CATEGORY_THEMES: Record<string, { banner: string; pill: string; Icon: typeof Music2 }> = {
  concert: {
    banner: 'from-[#232b12] via-[#1b1b1b] to-[#141414]',
    pill: 'bg-[#C6F135]/15 text-[#C6F135] border-[#C6F135]/30',
    Icon: Music2,
  },
  conference: {
    banner: 'from-[#282415] via-[#1b1b1b] to-[#141414]',
    pill: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
    Icon: Mic2,
  },
  sports: {
    banner: 'from-[#10291b] via-[#1b1b1b] to-[#141414]',
    pill: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
    Icon: Trophy,
  },
  theatre: {
    banner: 'from-[#2b1822] via-[#1b1b1b] to-[#141414]',
    pill: 'bg-pink-400/15 text-pink-300 border-pink-400/30',
    Icon: Theater,
  },
};

function formatDateChip(isoDate: string): { day: string; month: string } {
  const date = new Date(isoDate);
  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
  };
}

export function EventCard({ event, onBook }: EventCardProps) {
  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable <= 0;
  const fastFilling = !started && !soldOut && event.seatsAvailable <= 15;
  const disabled = started || soldOut;

  const theme = CATEGORY_THEMES[event.category.toLowerCase()] ?? {
    banner: 'from-[#232b12] via-[#1b1b1b] to-[#141414]',
    pill: 'bg-[#C6F135]/15 text-[#C6F135] border-[#C6F135]/30',
    Icon: Ticket,
  };
  const { Icon } = theme;
  const chip = formatDateChip(event.eventDate);

  const buttonLabel = started ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2C2C2C] bg-[#202020] shadow-lg transition duration-200 hover:-translate-y-1 hover:border-[#C6F135]/70">
      <div>
        {/* Editorial dark header with category glow */}
        <div
          className={`relative h-32 border-b border-[#2C2C2C] bg-gradient-to-br ${theme.banner} p-4`}
        >
          <Icon className="absolute -bottom-3 -right-3 h-24 w-24 text-white/[0.06] transition duration-300 group-hover:scale-110 group-hover:text-[#C6F135]/15" />

          <div className="relative flex items-start justify-between gap-2">
            <span className="rounded-md border border-[#323232] bg-[#101010]/80 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-[#A3A3A3]">
              {event.eventCode}
            </span>

            <div className="flex flex-col items-center rounded-xl bg-[#C6F135] px-2.5 py-1 text-center text-[#101010] shadow-md">
              <span className="text-sm font-extrabold leading-none">{chip.day}</span>
              <span className="mt-0.5 text-[10px] font-extrabold tracking-wider">
                {chip.month}
              </span>
            </div>
          </div>

          <div className="relative mt-4 flex items-center gap-2">
            {soldOut ? (
              <span className="inline-flex items-center rounded-full border border-red-500/40 bg-red-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-red-300">
                Sold Out
              </span>
            ) : started ? (
              <span className="inline-flex items-center rounded-full border border-[#383838] bg-[#101010]/80 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                Started
              </span>
            ) : fastFilling ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#101010]">
                <Flame className="h-3 w-3" />
                Fast Filling
              </span>
            ) : null}
          </div>
        </div>

        {/* Card content */}
        <div className="p-5 pb-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${theme.pill}`}
          >
            {event.category}
          </span>

          <h3 className="mt-2.5 line-clamp-2 text-lg font-extrabold tracking-tight text-white transition group-hover:text-[#C6F135]">
            {event.name}
          </h3>

          <dl className="mt-3.5 space-y-2 text-sm text-[#A3A3A3]">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <dd>{formatEventDate(event.eventDate)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <dd className="truncate">{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2">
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
          <p className="text-xl font-extrabold text-white">
            {formatCurrency(event.ticketPrice)}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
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
