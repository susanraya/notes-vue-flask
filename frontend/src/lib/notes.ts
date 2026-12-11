/**
 * The one store every screen of this app reads and writes notes through. Plain text
 * only: a note is an id, its text and when it was last touched, nothing else -- no rich
 * formatting, no folders, no tags (AC-002). Persisted to this browser's localStorage so a
 * note created on the Note screen is there the next time the Notes screen reads the list
 * (AC-001), and survives a reload; guarded for a server render and a blocked store the
 * same way src/lib/api.ts guards the session token.
 */
import { ref } from "vue";

export interface Note {
  id: string;
  text: string;
  updatedAt: string;
}

const STORAGE_KEY = "notes-vue-flask:notes";

const SEED: Note[] = [
  {
    id: "n1",
    text: "Rent split for December\nMarta paid the full 1,480 on the 2nd. I owe 740, minus the 95 I covered for the boiler service, so 645. Transfer on Friday when the salary lands.",
    updatedAt: "2026-12-11T09:42:00",
  },
  {
    id: "n2",
    text: "Dentist, ask about the night guard\nAppointment Thu 18 Dec, 08:30, Kirkgate practice.\nAsk what the guard costs and whether last year's X-rays still count.\nTake the insurance card.",
    updatedAt: "2026-12-11T08:05:00",
  },
  {
    id: "n3",
    text: "Bike service\nFront pads are down to the line. Chain measures 0.6 on the gauge so it can wait another month. Rear light bracket is cracked, the shop on Ashfield Road has the right one for 14.",
    updatedAt: "2026-12-10T19:20:00",
  },
  {
    id: "n4",
    text: "Books Marta lent me\nThe Dispossessed\nA Month in the Country\nThe Peregrine, give this one back first, it was her father's copy.",
    updatedAt: "2026-12-09T21:12:00",
  },
  {
    id: "n5",
    text: "Meter readings\n08 Dec, electricity 48,219. Gas 7,104.\n08 Nov, electricity 47,603. Gas 6,802.\nSend them before the 15th or they estimate again.",
    updatedAt: "2026-12-08T07:15:00",
  },
  {
    id: "n6",
    text: "Shopping, Saturday\nRye flour, tinned tomatoes, olive oil, two lemons, coffee for the cafetiere, washing-up liquid, bin bags, oats.",
    updatedAt: "2026-12-06T11:48:00",
  },
  {
    id: "n7",
    text: "Sourdough timings\nFeed the starter at 21:00, it peaks near 07:00 in the cold kitchen. Mix at 08:00, four folds twenty minutes apart, shape at 13:00, fridge overnight, bake at 240 with the lid on for 20 minutes.",
    updatedAt: "2026-11-29T16:30:00",
  },
];

function readStorage(): Note[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Note[]) : null;
  } catch {
    return null;
  }
}

function writeStorage(value: Note[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode, quota): the note just won't persist.
  }
}

/** The shared, reactive list of notes. Every screen reads this same ref. */
export const notes = ref<Note[]>(readStorage() ?? SEED);

function persist(): void {
  writeStorage(notes.value);
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `n${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Saves a new plain-text note at the front of the list. The caller (the Note screen) has
 * already checked the text is not empty (AC-003); this still trims and refuses blank
 * input so no path into the store can create a blank entry.
 */
export function addNote(text: string): Note | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const note: Note = { id: makeId(), text: trimmed, updatedAt: new Date().toISOString() };
  notes.value = [note, ...notes.value];
  persist();
  return note;
}

export function getNote(id: string): Note | undefined {
  return notes.value.find((candidate) => candidate.id === id);
}

/**
 * Saves the edited text of an existing note (AC-004) and bumps its updatedAt to now, so
 * the shared, reactive list -- already sorted newest-edit-first by every screen that reads
 * it -- carries it to the top (AC-005). Refuses blank text the same way addNote does, and
 * returns null when the id is not found so the caller can show "did not open".
 */
export function updateNote(id: string, text: string): Note | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const index = notes.value.findIndex((candidate) => candidate.id === id);
  if (index === -1) return null;
  const updated: Note = {
    ...notes.value[index],
    text: trimmed,
    updatedAt: new Date().toISOString(),
  };
  const next = [...notes.value];
  next[index] = updated;
  notes.value = next;
  persist();
  return updated;
}

export function removeNote(id: string): void {
  notes.value = notes.value.filter((candidate) => candidate.id !== id);
  persist();
}
