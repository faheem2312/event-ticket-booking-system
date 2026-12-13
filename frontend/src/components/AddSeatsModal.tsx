import { PlusCircle, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onSubmit: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onSubmit }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(event.id, parseInt(seats, 10));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl border border-[#2F2F2F] bg-[#202020] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">Add Seats</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-[#2A2A2A] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm font-semibold text-white">
          {event.name}{' '}
          <span className="font-mono text-xs font-normal text-[#A3A3A3]">({event.eventCode})</span>
        </p>
        <p className="text-xs text-[#A3A3A3]">Current seats available: {event.seatsAvailable}</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Seats to Add
            </label>
            <input
              type="number"
              min={1}
              step={1}
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#323232] bg-[#101010] px-3 py-2 text-sm text-white focus:border-[#C6F135] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 py-2 text-sm font-extrabold text-[#101010] hover:bg-[#34d670] disabled:opacity-50"
            >
              <PlusCircle className="h-4 w-4" />
              {submitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
