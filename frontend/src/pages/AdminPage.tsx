import { Armchair, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { resolveEventImage } from '../components/EventCard';
import { EventFormModal } from '../components/EventFormModal';
import { EventItem, EventPayload } from '../types';
import { formatCurrency, formatEventDate, isEventStarted } from '../utils/format';

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listEvents(true);
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const stats = useMemo(() => {
    const upcoming = events.filter((e) => !isEventStarted(e.eventDate)).length;
    const totalSeats = events.reduce((acc, e) => acc + e.seatsAvailable, 0);
    const soldOut = events.filter((e) => e.seatsAvailable === 0).length;
    return { total: events.length, upcoming, totalSeats, soldOut };
  }, [events]);

  async function handleCreate(payload: EventPayload) {
    await api.createEvent(payload);
    await loadEvents();
  }

  async function handleUpdate(payload: EventPayload) {
    if (!editingEvent) return;
    await api.updateEvent(editingEvent.id, payload);
    await loadEvents();
  }

  async function handleDelete(eventId: string) {
    setError(null);
    try {
      await api.deleteEvent(eventId);
      setConfirmDeleteId(null);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  }

  async function handleAddSeats(eventId: string, seats: number) {
    await api.addSeats(eventId, seats);
    await loadEvents();
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-[26px] font-bold text-white sm:text-[28px]">
            Admin Studio
          </h1>
          <p className="mt-1 text-[15px] text-[#A3A3A3]">
            Create, edit, delete events, and replenish available seats.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C6F135] px-4 py-2.5 text-sm font-extrabold text-[#101010] shadow-md shadow-[#C6F135]/20 hover:bg-[#d4f755]"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </button>
      </div>

      {/* KPI Strip */}
      <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#2C2C2C] bg-[#202020] p-4 shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">Total Events</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-[#2C2C2C] bg-[#202020] p-4 shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">Upcoming</p>
          <p className="mt-1 text-2xl font-extrabold text-[#22C55E]">{stats.upcoming}</p>
        </div>
        <div className="rounded-2xl border border-[#2C2C2C] bg-[#202020] p-4 shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">Available Seats</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C6F135]">{stats.totalSeats}</p>
        </div>
        <div className="rounded-2xl border border-[#2C2C2C] bg-[#202020] p-4 shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">Sold Out</p>
          <p className="mt-1 text-2xl font-extrabold text-red-400">{stats.soldOut}</p>
        </div>
      </section>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#2C2C2C] bg-[#202020] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#2C2C2C] bg-[#161616] text-xs uppercase tracking-wider text-[#A3A3A3]">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2A]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#A3A3A3]">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#A3A3A3]">
                    No events found. Click &ldquo;Add Event&rdquo; to create your first event.
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="hover:bg-[#262626]">
                    <td className="booking-number px-4 py-3.5 font-mono text-xs font-bold text-[#C6F135]">
                      {event.eventCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveEventImage(event)}
                          alt={event.name}
                          className="h-10 w-14 shrink-0 rounded-lg border border-[#323232] object-cover"
                        />
                        <div>
                          <p className="font-heading font-bold text-white">{event.name}</p>
                          <p className="text-[13px] text-[#A3A3A3]">{event.venue}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-[#A3A3A3]">{event.category}</td>
                    <td className="px-4 py-3.5 text-[13px] text-[#A3A3A3] tabular-nums">
                      {formatEventDate(event.eventDate)}
                    </td>
                    <td className="price px-4 py-3.5 font-heading font-bold text-white">
                      {formatCurrency(event.ticketPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          event.seatsAvailable === 0
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-[#22C55E]/20 text-[#22C55E]'
                        }`}
                      >
                        {event.seatsAvailable}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSeatsEvent(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/15 px-2.5 py-1.5 text-xs font-bold text-[#22C55E] hover:bg-[#22C55E]/25"
                        >
                          <Armchair className="h-3.5 w-3.5" />
                          + Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingEvent(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#363636] bg-[#161616] px-2.5 py-1.5 text-xs font-semibold text-white hover:border-[#C6F135]/60"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {confirmDeleteId === event.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(event.id)}
                              className="rounded-lg bg-red-500 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-600"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-[#363636] bg-[#161616] px-2 py-1.5 text-xs font-semibold text-[#A3A3A3] hover:text-white"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(event.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-300 hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <EventFormModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreate}
        />
      )}

      {editingEvent && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSubmit={handleUpdate}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onSubmit={handleAddSeats}
        />
      )}
    </main>
  );
}
