import { CalendarDays, MapPin, Tag, Ticket, Users } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  concert: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  conference: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  theatre: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export function EventCard({ event, onBook }: EventCardProps) {
  const started = isEventStarted(event.eventDate);
  const soldOut = event.seatsAvailable <= 0;
  const disabled = started || soldOut;

  const badgeStyle =
    CATEGORY_COLORS[event.category.toLowerCase()] ??
    'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';

  const buttonLabel = started ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 shadow-lg transition hover:-translate-y-0.5 hover:border-indigo-500/50 hover:bg-slate-900">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            <Tag className="h-3 w-3" />
            {event.category}
          </span>
          <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-400">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-300 transition">
          {event.name}
        </h3>

        <dl className="mt-4 space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd>{formatEventDate(event.eventDate)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-400" />
            <dd>
              {soldOut ? (
                <span className="font-semibold text-rose-400">0 seats left</span>
              ) : event.seatsAvailable <= 10 ? (
                <span className="font-semibold text-amber-300">
                  Only {event.seatsAvailable} seats left
                </span>
              ) : (
                <span>{event.seatsAvailable} seats available</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Ticket Price</p>
          <p className="text-xl font-extrabold text-white">{formatCurrency(event.ticketPrice)}</p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            disabled
              ? 'cursor-not-allowed border border-slate-700 bg-slate-800/70 text-slate-500'
              : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 active:scale-[0.98]'
          }`}
        >
          <Ticket className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
