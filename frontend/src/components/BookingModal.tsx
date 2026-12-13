import { CalendarDays, MapPin, Minus, Plus, ShieldCheck, Ticket, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate } from '../utils/format';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

const QUICK_COUNTS = [1, 2, 4, 6];

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [tickets, setTickets] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxSeats = Math.max(1, event.seatsAvailable);
  const totalPrice = tickets * event.ticketPrice;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#2F2F2F] bg-[#202020] shadow-2xl">
        <div className="border-b border-[#2C2C2C] bg-[#161616] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="rounded-md bg-[#C6F135]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#C6F135]">
                {event.eventCode}
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-white">{event.name}</h2>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#A3A3A3]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#C6F135]" />
                  {event.venue}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5 text-[#C6F135]" />
                  {formatEventDate(event.eventDate)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="rounded-full p-1.5 text-[#A3A3A3] hover:bg-[#2A2A2A] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="ticket-count" className="text-sm font-bold text-white">
                How many seats?
              </label>
              <span className="text-xs font-semibold text-[#22C55E]">
                {event.seatsAvailable} available
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {QUICK_COUNTS.filter((n) => n <= maxSeats).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setTickets(count)}
                  className={`flex h-9 w-11 items-center justify-center rounded-xl border text-sm font-extrabold transition ${
                    tickets === count
                      ? 'border-[#C6F135] bg-[#C6F135] text-[#101010]'
                      : 'border-[#323232] bg-[#161616] text-white hover:border-[#C6F135]/60'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#323232] bg-[#161616] text-white hover:border-[#C6F135]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                value={tickets}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setTickets(Number.isNaN(parsed) ? 1 : Math.min(maxSeats, Math.max(1, parsed)));
                }}
                className="h-10 w-24 rounded-xl border border-[#323232] bg-[#101010] text-center text-base font-extrabold text-white focus:border-[#C6F135] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#323232] bg-[#161616] text-white hover:border-[#C6F135]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-[#2C2C2C] bg-[#161616] p-4 text-sm">
            <div className="flex items-center justify-between text-[#A3A3A3]">
              <span>
                Tickets ({tickets} × {formatCurrency(event.ticketPrice)})
              </span>
              <span className="price font-semibold text-white">{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex items-center justify-between text-[#A3A3A3]">
              <span>Convenience Fee</span>
              <span className="font-bold text-[#22C55E]">FREE</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#2C2C2C] pt-2.5">
              <span className="font-bold text-white">Amount Payable</span>
              <span className="price font-heading text-2xl font-extrabold text-[#C6F135]">
                {formatCurrency(totalPrice)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#A3A3A3]">
              <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              Instant pass
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#323232] px-4 py-2.5 text-sm font-semibold text-[#A3A3A3] hover:bg-[#2A2A2A] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C6F135] px-5 py-2.5 text-sm font-extrabold text-[#101010] shadow-lg shadow-[#C6F135]/20 hover:bg-[#d4f755] disabled:opacity-50"
              >
                <Ticket className="h-4 w-4" />
                {submitting ? 'Booking...' : 'Confirm & Book'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
