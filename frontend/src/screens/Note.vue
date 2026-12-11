<script setup>
import { ref, reactive, computed, nextTick, watch } from "vue";
import { useRoute } from "vue-router";
import { Button, Card, Textarea, Label, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { addNote, getNote, updateNote } from "@/lib/notes";

const {
  IconCheck,
  IconClock,
  IconTrash,
  IconEdit,
  IconArrowLeft,
  IconAlertCircle,
  IconCheckCircle,
} = Icons;
const navigate = useNavigate();
const route = useRoute();

const INITIAL_TEXT = `Bike service, Rosenthal Cycles
Dropped the Pinarello off on Tuesday 9 Dec. Bent derailleur hanger, new chain and cassette.
Quote is 184 EUR, ready Friday after 15:00. Ask about the creak in the bottom bracket before they take payment.
Pickup slip is in the kitchen drawer, second from the top. Bring the spare key for the wheel lock.`;

const line = `color-mix(in srgb, ${brand.neutralColor} 26%, ${brand.backgroundColor})`;
const surface = `color-mix(in srgb, ${brand.neutralColor} 7%, ${brand.backgroundColor})`;
const muted = brand.neutralColor;

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
const ease =
  "transition duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none";

const note = reactive({ text: INITIAL_TEXT, savedAt: "10 Dec 2026 at 18:24" });
const noteId = ref(null);
const draft = ref("");
const mode = ref("read"); // read | edit
const isNew = ref(false);
const screenState = ref("ready"); // ready | loading | error | blocked | deleted
const fieldError = ref("");
const savedFlash = ref(false);
const confirming = ref(false);
const keepBtn = ref(null);

const source = computed(() => (mode.value === "edit" ? draft.value : note.text));
const title = computed(() => {
  const first = source.value
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!first) return isNew.value ? "New note" : "Untitled note";
  return first.length > 64 ? first.slice(0, 64) + "..." : first;
});
const words = computed(() => source.value.trim().split(/\s+/).filter(Boolean).length);
const chars = computed(() => draft.value.length);
const dirty = computed(() => mode.value === "edit" && draft.value !== note.text);

function formatSavedAt(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${day} at ${time}`;
}

function stamp() {
  return formatSavedAt(new Date().toISOString());
}

// Opening the screen for a particular note (AC-004): the id travels in the route's query,
// set by the notes list when a row is opened. Loading it here, rather than once on mount,
// also picks up a later id if the router reuses this component instance for another note.
watch(
  () => route.query.id,
  (value) => {
    const id = typeof value === "string" ? value : null;
    if (!id) return;
    const existing = getNote(id);
    confirming.value = false;
    savedFlash.value = false;
    fieldError.value = "";
    if (existing) {
      noteId.value = id;
      note.text = existing.text;
      note.savedAt = formatSavedAt(existing.updatedAt);
      isNew.value = false;
      mode.value = "read";
      screenState.value = "ready";
    } else {
      noteId.value = id;
      screenState.value = "error";
    }
  },
  { immediate: true },
);

function startEdit() {
  draft.value = note.text;
  fieldError.value = "";
  savedFlash.value = false;
  confirming.value = false;
  mode.value = "edit";
}

function startNew() {
  isNew.value = true;
  draft.value = "";
  fieldError.value = "";
  savedFlash.value = false;
  screenState.value = "ready";
  mode.value = "edit";
}

function cancelEdit() {
  if (isNew.value) {
    navigate("notes");
    return;
  }
  draft.value = "";
  fieldError.value = "";
  mode.value = "read";
}

function saveNote() {
  if (!draft.value.trim()) {
    fieldError.value = isNew.value
      ? "This note has no text yet, so there is nothing to save. Type a line, or leave to discard it."
      : "A note needs at least one word. Type something, or choose Cancel to keep the text you had.";
    return;
  }
  if (isNew.value) {
    // A brand new note is saved into the shared store, not onto the demo note shown
    // when this screen opens without one: it is the one that must turn up in the list.
    addNote(draft.value);
    fieldError.value = "";
    isNew.value = false;
    navigate("notes");
    return;
  }
  if (noteId.value) {
    const updated = updateNote(noteId.value, draft.value);
    if (updated) {
      note.text = updated.text;
      note.savedAt = formatSavedAt(updated.updatedAt);
    }
  } else {
    note.text = draft.value;
    note.savedAt = stamp();
  }
  fieldError.value = "";
  isNew.value = false;
  mode.value = "read";
  savedFlash.value = true;
}

function askDelete() {
  confirming.value = true;
  nextTick(() => keepBtn.value && keepBtn.value.focus && keepBtn.value.focus());
}

function confirmDelete() {
  confirming.value = false;
  screenState.value = "deleted";
}

function undoDelete() {
  screenState.value = "ready";
  mode.value = "read";
  savedFlash.value = false;
}

const PREVIEW = [
  { key: "ready", label: "Reading" },
  { key: "new", label: "New note" },
  { key: "loading", label: "Opening" },
  { key: "error", label: "Did not open" },
  { key: "blocked", label: "Storage blocked" },
  { key: "deleted", label: "Deleted" },
];

function preview(key) {
  confirming.value = false;
  savedFlash.value = false;
  fieldError.value = "";
  if (key === "new") {
    startNew();
    return;
  }
  isNew.value = false;
  mode.value = "read";
  screenState.value = key;
}
</script>

<template>
  <div
    class="min-h-screen w-full"
    :style="{
      backgroundColor: brand.backgroundColor,
      color: brand.primaryColor,
      fontFamily: brand.fontBody,
      '--tw-ring-color': brand.primaryColor,
      '--tw-ring-offset-color': brand.backgroundColor,
    }"
  >
    <div class="mx-auto w-full max-w-[640px] px-5 pb-5">
      <!-- Header -->
      <header class="pt-5">
        <Button
          :class="[
            '-ml-2 inline-flex h-11 items-center gap-1 rounded-[12px] px-2 text-[14px] hover:opacity-70',
            ease,
            focusRing,
          ]"
          :style="{ color: muted }"
          @click="navigate('notes')"
        >
          <IconArrowLeft class="h-4 w-4" aria-hidden="true" />
          All notes
        </Button>

        <h1 class="mt-2 text-[20px] font-semibold leading-[1.3] tracking-[-0.01em]">
          {{ screenState === "deleted" ? "Note deleted" : title }}
        </h1>

        <p
          class="mt-1 flex flex-wrap items-center gap-2 text-[12px]"
          :style="{ color: muted, fontVariantNumeric: 'tabular-nums' }"
        >
          <span v-if="isNew">Not saved yet</span>
          <span v-else>Edited {{ note.savedAt }}</span>
          <span aria-hidden="true">&middot;</span>
          <span>{{ words }} words</span>
          <span class="rounded-full border px-2 py-1" :style="{ borderColor: line }"
            >This browser only</span
          >
          <span
            v-if="dirty"
            class="inline-flex items-center gap-1 rounded-full border px-2 py-1"
            :style="{ borderColor: line }"
          >
            <IconClock class="h-3 w-3" aria-hidden="true" />Unsaved changes
          </span>
        </p>
      </header>

      <div class="mt-5 border-t" :style="{ borderColor: line }"></div>

      <main class="pt-5">
        <!-- Opening (loading) -->
        <div
          v-if="screenState === 'loading'"
          aria-busy="true"
          class="animate-pulse motion-reduce:animate-none"
        >
          <p class="text-[14px]" :style="{ color: muted }">
            Opening the note stored in this browser.
          </p>
          <div class="mt-5 space-y-2">
            <div class="h-5 w-3/4 rounded-[12px]" :style="{ backgroundColor: surface }"></div>
            <div class="h-5 w-full rounded-[12px]" :style="{ backgroundColor: surface }"></div>
            <div class="h-5 w-11/12 rounded-[12px]" :style="{ backgroundColor: surface }"></div>
            <div class="h-5 w-2/3 rounded-[12px]" :style="{ backgroundColor: surface }"></div>
          </div>
        </div>

        <!-- Did not open (error) -->
        <Card
          v-else-if="screenState === 'error'"
          class="rounded-[12px] border p-5"
          :style="{ borderColor: line, backgroundColor: brand.backgroundColor }"
        >
          <h2 class="flex items-center gap-2 text-[16px] font-semibold">
            <IconAlertCircle class="h-4 w-4" aria-hidden="true" />
            This note did not open
          </h2>
          <p class="mt-2 text-[14px] leading-[1.5]" :style="{ color: muted }">
            The note store in this browser returned nothing for it. That usually means the record
            was removed while the app was open. Nothing was written, so your other notes are
            untouched.
          </p>
          <div class="mt-5 flex flex-wrap gap-2">
            <Button
              :class="[
                'inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[14px] font-medium hover:opacity-90 active:translate-y-px',
                ease,
                focusRing,
              ]"
              :style="{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }"
              @click="preview('ready')"
              >Try opening it again</Button
            >
            <Button
              :class="[
                'inline-flex h-11 items-center rounded-[12px] border px-5 text-[14px] hover:opacity-70',
                ease,
                focusRing,
              ]"
              :style="{ borderColor: line }"
              @click="navigate('notes')"
              >Back to all notes</Button
            >
          </div>
        </Card>

        <!-- Deleted -->
        <Empty
          v-else-if="screenState === 'deleted'"
          title="Removed from this browser"
          :description="
            '“' +
            title +
            '” is gone from this device. There is no copy on a server and none on your other devices.'
          "
        >
          <template #action>
            <div class="flex flex-wrap justify-center gap-2">
              <Button
                :class="[
                  'inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[14px] font-medium hover:opacity-90 active:translate-y-px',
                  ease,
                  focusRing,
                ]"
                :style="{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }"
                @click="undoDelete"
              >
                <IconArrowLeft class="h-4 w-4" aria-hidden="true" />Put the note back
              </Button>
              <Button
                :class="[
                  'inline-flex h-11 items-center rounded-[12px] border px-5 text-[14px] hover:opacity-70',
                  ease,
                  focusRing,
                ]"
                :style="{ borderColor: line }"
                @click="navigate('notes')"
                >All notes</Button
              >
            </div>
          </template>
        </Empty>

        <!-- Reading / editing -->
        <template v-else>
          <!-- Storage blocked -->
          <div
            v-if="screenState === 'blocked'"
            class="mb-5 rounded-[12px] border p-5"
            :style="{ borderColor: brand.accentColor, backgroundColor: surface }"
          >
            <h2 class="flex items-center gap-2 text-[16px] font-semibold">
              <IconAlertCircle class="h-4 w-4" aria-hidden="true" />
              This browser is blocking saves
            </h2>
            <p class="mt-2 text-[14px] leading-[1.5]" :style="{ color: muted }">
              Storage for this site is turned off, which happens in private windows and when site
              data is set to blocked. Only you can turn it back on: open your browser's site
              settings for this page, allow site data, then reload. Your text stays in this tab
              until then.
            </p>
          </div>

          <!-- Read -->
          <template v-if="mode === 'read'">
            <article class="relative pl-5">
              <span
                aria-hidden="true"
                class="absolute left-0 top-0 h-10 w-px"
                :style="{ backgroundColor: brand.primaryColor }"
              ></span>
              <span
                aria-hidden="true"
                class="absolute bottom-0 left-0 top-10 w-px"
                :style="{ backgroundColor: line }"
              ></span>
              <p class="whitespace-pre-wrap text-[18px] leading-[1.6]">{{ note.text }}</p>
            </article>

            <p v-if="savedFlash" role="status" class="mt-5 flex items-center gap-2 text-[14px]">
              <IconCheckCircle class="h-4 w-4" aria-hidden="true" />
              Saved in this browser at {{ note.savedAt.split("at ")[1] }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-2">
              <Button
                :class="[
                  'inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[16px] font-medium hover:opacity-90 active:translate-y-px',
                  ease,
                  focusRing,
                ]"
                :style="{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }"
                @click="startEdit"
              >
                <IconEdit class="h-4 w-4" aria-hidden="true" />Edit this note
              </Button>
              <Button
                v-if="!confirming"
                :class="[
                  'inline-flex h-11 items-center gap-2 rounded-[12px] border px-5 text-[14px] hover:opacity-70',
                  ease,
                  focusRing,
                ]"
                :style="{ borderColor: line, color: muted }"
                @click="askDelete"
              >
                <IconTrash class="h-4 w-4" aria-hidden="true" />Delete
              </Button>
            </div>

            <Transition
              enter-active-class="transition duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
              enter-from-class="opacity-0 -translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div
                v-if="confirming"
                role="group"
                aria-label="Confirm deleting this note"
                class="mt-5 rounded-[12px] border p-5"
                :style="{ borderColor: brand.accentColor }"
                @keydown.esc="confirming = false"
              >
                <h2 class="text-[16px] font-semibold">Delete this note?</h2>
                <p class="mt-2 text-[14px] leading-[1.5]" :style="{ color: muted }">
                  It is erased from this browser as soon as you confirm. The app keeps no backup, so
                  the text cannot be brought back later.
                </p>
                <div class="mt-5 flex flex-wrap gap-2">
                  <Button
                    :class="[
                      'inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[14px] font-medium hover:opacity-90 active:translate-y-px',
                      ease,
                      focusRing,
                    ]"
                    :style="{ backgroundColor: brand.accentColor, color: brand.backgroundColor }"
                    @click="confirmDelete"
                  >
                    <IconTrash class="h-4 w-4" aria-hidden="true" />Yes, delete it
                  </Button>
                  <Button
                    ref="keepBtn"
                    :class="[
                      'inline-flex h-11 items-center rounded-[12px] border px-5 text-[14px] hover:opacity-70',
                      ease,
                      focusRing,
                    ]"
                    :style="{ borderColor: line }"
                    @click="confirming = false"
                    >Keep the note</Button
                  >
                </div>
              </div>
            </Transition>
          </template>

          <!-- Edit -->
          <form v-else @submit.prevent="saveNote">
            <Label for="note-text" class="block text-[14px] font-medium">Note text</Label>
            <p id="note-help" class="mt-1 text-[12px] leading-[1.5]" :style="{ color: muted }">
              Plain text only. The first line becomes the name you see in your list.
            </p>
            <Textarea
              id="note-text"
              v-model="draft"
              rows="10"
              :aria-invalid="fieldError ? 'true' : 'false'"
              :aria-describedby="fieldError ? 'note-error note-help' : 'note-help'"
              placeholder="Shopping, Thursday: oat milk, rye bread, stamps"
              :class="[
                'mt-2 block w-full resize-y rounded-[12px] border p-5 text-[16px] leading-[1.6]',
                ease,
                focusRing,
              ]"
              :style="{
                borderColor: fieldError ? brand.accentColor : line,
                backgroundColor: brand.backgroundColor,
                color: brand.primaryColor,
                minHeight: '240px',
              }"
              @keydown.esc.prevent="cancelEdit"
              @keydown.ctrl.enter.prevent="saveNote"
              @keydown.meta.enter.prevent="saveNote"
            />

            <p
              v-if="fieldError"
              id="note-error"
              role="alert"
              class="mt-2 flex items-start gap-2 text-[14px] leading-[1.5]"
            >
              <IconAlertCircle class="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              {{ fieldError }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-2">
              <Button
                type="submit"
                :class="[
                  'inline-flex h-11 items-center gap-2 rounded-[12px] px-5 text-[16px] font-medium hover:opacity-90 active:translate-y-px',
                  ease,
                  focusRing,
                ]"
                :style="{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }"
              >
                <IconCheck class="h-4 w-4" aria-hidden="true" />
                {{ isNew ? "Save new note" : "Save changes" }}
              </Button>
              <Button
                type="button"
                :class="[
                  'inline-flex h-11 items-center rounded-[12px] border px-5 text-[14px] hover:opacity-70',
                  ease,
                  focusRing,
                ]"
                :style="{ borderColor: line }"
                @click="cancelEdit"
                >{{ isNew ? "Discard" : "Cancel" }}</Button
              >
              <span
                class="ml-auto text-[12px]"
                :style="{ color: muted, fontVariantNumeric: 'tabular-nums' }"
                >{{ chars }} characters</span
              >
            </div>

            <p class="mt-2 text-[12px]" :style="{ color: muted }">
              Press Ctrl and Enter to save, Esc to leave the text as it was.
            </p>
          </form>
        </template>
      </main>

      <!-- Footer -->
      <footer
        class="mt-10 border-t pt-5 text-[12px] leading-[1.5]"
        :style="{ borderColor: line, color: muted }"
      >
        <p>
          notes vue flask keeps this note in your browser on this device. Clearing browser data or
          switching device removes it, and nothing is sent anywhere.
        </p>
        <Button
          :class="[
            'mt-2 inline-flex h-11 items-center gap-1 rounded-[12px] text-[12px] underline underline-offset-4 hover:opacity-70',
            ease,
            focusRing,
          ]"
          :style="{ color: brand.primaryColor }"
          @click="navigate('about')"
          >How storage works</Button
        >

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <span>Preview a state:</span>
          <ul class="flex flex-wrap gap-2">
            <li v-for="p in PREVIEW" :key="p.key">
              <Button
                :aria-pressed="
                  screenState === p.key || (p.key === 'new' && isNew) ? 'true' : 'false'
                "
                :class="[
                  'inline-flex h-11 items-center rounded-full border px-5 text-[12px] hover:opacity-70',
                  ease,
                  focusRing,
                ]"
                :style="
                  (screenState === p.key && !(p.key === 'ready' && isNew)) ||
                  (p.key === 'new' && isNew)
                    ? { borderColor: brand.primaryColor, color: brand.primaryColor }
                    : { borderColor: line, color: muted }
                "
                @click="preview(p.key)"
                >{{ p.label }}</Button
              >
            </li>
          </ul>
        </div>
      </footer>
    </div>
  </div>
</template>
