<script setup>
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { Button, Input, Label, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate, toPath } from "@/lib/navigate";
import { notes, removeNote } from "@/lib/notes";

const { IconPlus, IconSearch, IconX, IconTrash, IconAlertCircle, IconCheckCircle } = Icons;
const navigate = useNavigate();
const router = useRouter();

// Opening a note needs to carry which one (AC-004), so the most recently edited can move
// to the top of this list on return (AC-005). `navigate()` only moves between screens by
// slug; the id travels as a query param the Note screen reads.
function openNote(note) {
  router.push({ path: toPath("note"), query: { id: note.id } });
}

const NOW = new Date("2026-12-11T10:30:00");

const hairline = brand.neutralColor + "33";
const tint = brand.neutralColor + "1f";

const query = ref("");
const loading = ref(true);
const confirmingId = ref(null);
const deletingId = ref(null);
const rowError = ref("");
const deletedTitle = ref("");
const keepEl = ref(null);

let writeAttempts = 0;
const timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

onMounted(() => later(() => (loading.value = false), 520));
onUnmounted(() => timers.forEach(clearTimeout));

const sorted = computed(() =>
  [...notes.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return sorted.value;
  return sorted.value.filter((n) => n.text.toLowerCase().includes(q));
});

const totalChars = computed(() =>
  notes.value.reduce((sum, n) => sum + n.text.length, 0).toLocaleString("en-GB"),
);

const titleOf = (n) => n.text.split("\n")[0];
const previewOf = (n) => n.text.split("\n").slice(1).join(" ").trim();

function relTime(iso) {
  const d = new Date(iso);
  const mins = Math.round((NOW - d) / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return mins + " minutes ago";
  const hrs = Math.round(mins / 60);
  if (hrs < 10) return hrs === 1 ? "1 hour ago" : hrs + " hours ago";
  const sameDay = d.toDateString() === NOW.toDateString();
  if (sameDay) return "earlier today";
  const yest = new Date(NOW);
  yest.setDate(yest.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function parts(text) {
  const q = query.value.trim();
  if (!q) return [{ t: text, hit: false }];
  const out = [];
  let rest = text;
  let guard = 0;
  while (guard++ < 12) {
    const i = rest.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) break;
    if (i > 0) out.push({ t: rest.slice(0, i), hit: false });
    out.push({ t: rest.slice(i, i + q.length), hit: true });
    rest = rest.slice(i + q.length);
  }
  if (rest) out.push({ t: rest, hit: false });
  return out;
}

function askDelete(id) {
  rowError.value = "";
  confirmingId.value = confirmingId.value === id ? null : id;
}

function cancelDelete() {
  confirmingId.value = null;
  rowError.value = "";
}

function runDelete(note) {
  rowError.value = "";
  deletingId.value = note.id;
  writeAttempts += 1;
  const firstTry = writeAttempts === 1;
  later(() => {
    deletingId.value = null;
    if (firstTry) {
      rowError.value =
        "This browser blocked the save, so the note is still here. Private browsing or a full cache can cause it. Try again.";
      return;
    }
    deletedTitle.value = titleOf(note);
    removeNote(note.id);
    confirmingId.value = null;
  }, 320);
}

watch(confirmingId, async (v) => {
  if (!v) return;
  await nextTick();
  if (keepEl.value) keepEl.value.focus();
});

const focusRing =
  "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const ease =
  "transition duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none";
</script>

<template>
  <div
    class="min-h-screen"
    :style="{
      backgroundColor: brand.backgroundColor,
      color: brand.primaryColor,
      fontFamily: brand.fontBody,
    }"
  >
    <div class="mx-auto w-full max-w-[640px] px-5 py-5">
      <header class="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1
            class="text-xl font-semibold tracking-tight"
            :style="{ fontFamily: brand.fontHeading }"
          >
            Notes
          </h1>
          <p class="mt-1 text-sm" :style="{ color: brand.neutralColor }">
            Everything you have written on this device, newest edit first.
          </p>
        </div>
        <Button
          class="min-h-[44px] rounded-[12px] px-5 text-sm font-medium"
          :class="[focusRing, ease, 'hover:opacity-85 active:opacity-70']"
          :style="{
            backgroundColor: brand.primaryColor,
            color: brand.backgroundColor,
            outlineColor: brand.primaryColor,
          }"
          @click="navigate('note')"
        >
          <IconPlus class="mr-1.5 h-4 w-4" aria-hidden="true" />
          New note
        </Button>
      </header>

      <div class="mt-5">
        <Label for="note-search" class="text-xs font-medium" :style="{ color: brand.neutralColor }">
          Search the text of your notes
        </Label>
        <div class="relative mt-1.5">
          <IconSearch
            class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
            :style="{ color: brand.neutralColor }"
          />
          <Input
            id="note-search"
            v-model="query"
            type="search"
            placeholder="rent, dentist, meter"
            class="min-h-[44px] w-full rounded-[12px] border bg-transparent pl-10 pr-10 text-base"
            :class="[focusRing, ease]"
            :style="{
              borderColor: hairline,
              color: brand.primaryColor,
              outlineColor: brand.primaryColor,
            }"
          />
          <button
            v-if="query"
            type="button"
            aria-label="Clear the search"
            class="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full"
            :class="[focusRing, ease, 'hover:opacity-70']"
            :style="{ color: brand.neutralColor, outlineColor: brand.primaryColor }"
            @click="query = ''"
          >
            <IconX class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Transition
        enter-active-class="transition duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
        enter-from-class="opacity-0 -translate-y-1"
        leave-active-class="transition duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
        leave-to-class="opacity-0"
      >
        <div
          v-if="deletedTitle"
          class="mt-5 flex items-center gap-2 rounded-[12px] border px-2.5 py-2.5"
          :style="{ borderColor: hairline }"
          role="status"
          aria-live="polite"
        >
          <IconCheckCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
          <p class="flex-1 text-sm">Deleted &ldquo;{{ deletedTitle }}&rdquo; from this browser.</p>
          <button
            type="button"
            aria-label="Dismiss this message"
            class="flex h-9 w-9 items-center justify-center rounded-full"
            :class="[focusRing, ease, 'hover:opacity-70']"
            :style="{ color: brand.neutralColor, outlineColor: brand.primaryColor }"
            @click="deletedTitle = ''"
          >
            <IconX class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </Transition>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p
          class="text-sm [font-variant-numeric:tabular-nums]"
          :style="{ color: brand.neutralColor }"
        >
          <span v-if="loading">Reading notes from this browser</span>
          <span v-else-if="query.trim()">
            {{ filtered.length }} of {{ notes.length }} notes contain &ldquo;{{
              query.trim()
            }}&rdquo;
          </span>
          <span v-else-if="notes.length">
            {{ notes.length }} notes, {{ totalChars }} characters of plain text
          </span>
          <span v-else>Nothing stored on this device yet</span>
        </p>
        <span
          class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs"
          :style="{ borderColor: hairline, color: brand.neutralColor }"
        >
          <IconCheckCircle class="h-3.5 w-3.5" aria-hidden="true" />
          Saved on this device, 10:28
        </span>
      </div>

      <ul v-if="loading" class="mt-2.5" aria-hidden="true">
        <li
          v-for="n in 3"
          :key="n"
          class="py-5"
          :class="n > 1 ? 'border-t' : ''"
          :style="{ borderColor: hairline }"
        >
          <div
            class="h-4 w-1/2 rounded-[4px] animate-pulse motion-reduce:animate-none"
            :style="{ backgroundColor: tint }"
          ></div>
          <div
            class="mt-2.5 h-3.5 w-4/5 rounded-[4px] animate-pulse motion-reduce:animate-none"
            :style="{ backgroundColor: tint }"
          ></div>
        </li>
      </ul>
      <p v-if="loading" class="sr-only" role="status">Loading your notes.</p>

      <ul v-else-if="filtered.length" class="mt-2.5" role="list">
        <li
          v-for="(note, i) in filtered"
          :key="note.id"
          class="py-1.5"
          :class="i > 0 ? 'border-t' : ''"
          :style="{ borderColor: hairline }"
        >
          <div class="flex items-start gap-2">
            <button
              type="button"
              class="min-w-0 flex-1 rounded-[12px] px-2.5 py-2.5 text-left"
              :class="[focusRing, ease, 'hover:bg-[color:var(--row)]']"
              :style="{ outlineColor: brand.primaryColor, '--row': tint }"
              @click="openNote(note)"
            >
              <span class="block truncate text-base font-medium">
                <template v-for="(p, pi) in parts(titleOf(note))" :key="pi">
                  <mark
                    v-if="p.hit"
                    class="rounded-[4px] px-1"
                    :style="{
                      backgroundColor: brand.accentColor + '26',
                      color: brand.primaryColor,
                    }"
                    >{{ p.t }}</mark
                  >
                  <template v-else>{{ p.t }}</template>
                </template>
              </span>
              <span
                v-if="previewOf(note)"
                class="mt-1 block truncate text-sm"
                :style="{ color: brand.neutralColor }"
              >
                {{ previewOf(note) }}
              </span>
              <span
                class="mt-1.5 block text-xs [font-variant-numeric:tabular-nums]"
                :style="{ color: brand.neutralColor }"
              >
                Edited {{ relTime(note.updatedAt) }}, {{ note.text.length }} characters
              </span>
            </button>
            <button
              type="button"
              :aria-label="'Delete note: ' + titleOf(note)"
              :aria-expanded="confirmingId === note.id"
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border"
              :class="[focusRing, ease, 'hover:opacity-70']"
              :style="{
                borderColor: confirmingId === note.id ? brand.primaryColor : 'transparent',
                color: brand.neutralColor,
                outlineColor: brand.primaryColor,
              }"
              @click="askDelete(note.id)"
            >
              <IconTrash class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <Transition
            enter-active-class="transition duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
            enter-from-class="opacity-0 -translate-y-1"
            leave-active-class="transition duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
            leave-to-class="opacity-0"
          >
            <div
              v-if="confirmingId === note.id"
              class="mt-1.5 rounded-[12px] border p-2.5"
              :style="{ borderColor: brand.primaryColor }"
              @keydown.escape.stop="cancelDelete"
            >
              <p class="text-sm">
                Delete &ldquo;{{ titleOf(note) }}&rdquo;? It leaves this browser for good. There is
                no backup.
              </p>
              <p
                v-if="rowError"
                class="mt-1.5 flex items-start gap-1.5 text-sm font-medium"
                role="alert"
              >
                <IconAlertCircle class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{{ rowError }}</span>
              </p>
              <div class="mt-2.5 flex flex-wrap gap-2">
                <button
                  ref="keepEl"
                  type="button"
                  class="min-h-[44px] rounded-[12px] border px-5 text-sm font-medium"
                  :class="[focusRing, ease, 'hover:opacity-70']"
                  :style="{ borderColor: hairline, outlineColor: brand.primaryColor }"
                  @click="cancelDelete"
                >
                  Keep note
                </button>
                <button
                  type="button"
                  :disabled="deletingId === note.id"
                  class="min-h-[44px] rounded-[12px] px-5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
                  :class="[focusRing, ease, 'hover:opacity-85 active:opacity-70']"
                  :style="{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    outlineColor: brand.primaryColor,
                  }"
                  @click="runDelete(note)"
                >
                  {{ deletingId === note.id ? "Deleting" : rowError ? "Try again" : "Delete note" }}
                </button>
              </div>
            </div>
          </Transition>
        </li>
      </ul>

      <div v-else class="mt-2.5 rounded-[12px] border p-5" :style="{ borderColor: hairline }">
        <Empty
          v-if="query.trim()"
          :title="'No note contains &ldquo;' + query.trim() + '&rdquo;'"
          description="Search reads the full text of every note, so a shorter word usually finds it. Spelling counts, nothing else does."
        >
          <template #action>
            <button
              type="button"
              class="min-h-[44px] rounded-[12px] border px-5 text-sm font-medium"
              :class="[focusRing, ease, 'hover:opacity-70']"
              :style="{ borderColor: hairline, outlineColor: brand.primaryColor }"
              @click="query = ''"
            >
              Show all notes
            </button>
          </template>
        </Empty>
        <Empty
          v-else
          title="This browser holds no notes yet"
          description="Write the first one. It is plain text, it saves on this device, and nobody signs in."
        >
          <template #action>
            <Button
              class="min-h-[44px] rounded-[12px] px-5 text-sm font-medium"
              :class="[focusRing, ease, 'hover:opacity-85']"
              :style="{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                outlineColor: brand.primaryColor,
              }"
              @click="navigate('note')"
            >
              <IconPlus class="mr-1.5 h-4 w-4" aria-hidden="true" />
              Write your first note
            </Button>
          </template>
        </Empty>
      </div>

      <footer class="mt-5 border-t pt-5" :style="{ borderColor: hairline }">
        <h2 class="sr-only">About your storage</h2>
        <p class="text-xs leading-relaxed" :style="{ color: brand.neutralColor }">
          notes vue flask keeps every note in this browser on this device. Clearing browser data, or
          picking up a different phone or laptop, means these notes are not there. No account, no
          sync, no cost.
        </p>
        <button
          type="button"
          class="mt-1.5 min-h-[44px] rounded-[12px] text-xs font-medium underline underline-offset-4"
          :class="[focusRing, ease, 'hover:opacity-70']"
          :style="{ outlineColor: brand.primaryColor }"
          @click="navigate('about')"
        >
          How storage works
        </button>
      </footer>
    </div>
  </div>
</template>
