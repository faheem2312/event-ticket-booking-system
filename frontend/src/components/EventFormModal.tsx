import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EventItem, EventPayload } from '../types';
import { toDatetimeLocalValue } from '../utils/format';

interface EventFormModalProps {
  initialEvent?: EventItem | null;
  onClose: () => void;
  onSubmit: (payload: EventPayload) => Promise<void>;
}

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export function EventFormModal({ initialEvent, onClose, onSubmit }: EventFormModalProps) {
  const isEditing = Boolean(initialEvent);

  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState(initialEvent?.category ?? 'concert');
  const [eventDate, setEventDate] = useState(
    initialEvent ? toDatetimeLocalValue(initialEvent.eventDate) : '',
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(initialEvent.ticketPrice) : '499',
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seatsAvailable) : '100',
  );
  const [imageUrl, setImageUrl] = useState(initialEvent?.imageUrl ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category: category.trim(),
        eventDate: new Date(eventDate).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: parseInt(seatsAvailable, 10),
        imageUrl: imageUrl.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[#2F2F2F] bg-[#202020] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white">
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-[#2A2A2A] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Event Code
            </label>
            <input
              required
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              placeholder="CONF-2027-01"
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm capitalize text-white focus:border-[#C6F135] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Event Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Indie Music & Arts Fest"
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Venue
            </label>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Pune International Arena"
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Ticket Price (₹)
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              required
              value={ticketPrice}
              onChange={(e) => setTicketPrice(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Seats Available
            </label>
            <input
              type="number"
              min={0}
              step={1}
              required
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Poster Image URL (optional)
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/events/concert-synthwave.jpg or https://..."
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white placeholder:text-[#6B6B6B] focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          {error && (
            <div className="sm:col-span-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300">
              {error}
            </div>
          )}

          <div className="sm:col-span-2 mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#323232] px-4 py-2 text-sm font-semibold text-[#A3A3A3] hover:bg-[#2A2A2A] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#C6F135] px-5 py-2 text-sm font-extrabold text-[#101010] hover:bg-[#d4f755] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
