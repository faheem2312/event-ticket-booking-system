import { CalendarDays, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BookingItem } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMyBookings();
      setBookings(res.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(bookingId: string) {
    setError(null);
    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId);
      setConfirmCancelId(null);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-[26px] font-bold text-white sm:text-[28px]">
            My Bookings
          </h1>
          <p className="mt-1 text-[15px] text-[#A3A3A3]">
            Your digital Vita passes and booking history. Eligible tickets can be cancelled before start time.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C6F135] px-4 py-2.5 text-sm font-extrabold text-[#101010] shadow-sm hover:bg-[#d4f755]"
        >
          <Ticket className="h-4 w-4" />
          Browse Events
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-[#2C2C2C] bg-[#202020]"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#333333] bg-[#202020] px-6 py-16 text-center">
          <p className="text-lg font-bold text-white">No tickets booked yet</p>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Explore live concerts, conferences, and shows to grab your first pass!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event;
            const canCancel =
              booking.status === 'CONFIRMED' && event && !isEventStarted(event.eventDate);
            const isConfirming = confirmCancelId === booking.id;

            return (
              <article
                key={booking.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#2C2C2C] bg-[#202020] shadow-lg sm:flex-row"
              >
                <div className="flex-1 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                        booking.status === 'CONFIRMED'
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                          : 'border-red-500/40 bg-red-500/15 text-red-300'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {event && (
                      <span className="booking-number rounded-md border border-[#323232] bg-[#101010] px-2 py-0.5 font-mono text-xs font-semibold text-[#C6F135]">
                        {event.eventCode}
                      </span>
                    )}
                    <span className="text-[13px] text-[#A3A3A3] tabular-nums">
                      Booked {formatEventDate(booking.bookedAt)}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-heading text-[21px] font-bold text-white">
                    {event?.name ?? 'Event Unavailable'}
                  </h2>

                  {event && (
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#A3A3A3]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <CalendarDays className="h-4 w-4 text-[#C6F135]" />
                        {formatEventDate(event.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-[#C6F135]" />
                        {event.venue}
                      </span>
                    </div>
                  )}
                </div>

                {/* Perforated Ticket Stub */}
                <div className="flex flex-row items-center justify-between gap-4 border-t border-dashed border-[#383838] bg-[#161616] p-5 sm:w-64 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0">
                  <div className="flex items-center gap-3 sm:w-full sm:justify-between">
                    <QrCode className="hidden h-9 w-9 text-[#A3A3A3] sm:block" />
                    <div className="text-left sm:text-right">
                      <p className="booking-number text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                        {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                      </p>
                      <p className="price font-heading text-2xl font-extrabold text-[#C6F135]">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>
                  </div>

                  {canCancel && (
                    <div className="flex items-center gap-2 sm:w-full sm:justify-end">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="rounded-lg border border-[#323232] bg-[#202020] px-2.5 py-1.5 text-xs font-semibold text-[#A3A3A3] hover:text-white"
                          >
                            Keep
                          </button>
                          <button
                            type="button"
                            disabled={cancellingId === booking.id}
                            onClick={() => handleCancel(booking.id)}
                            className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 disabled:opacity-50"
                          >
                            {cancellingId === booking.id ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/20"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
