<script setup>
import { ref, computed, onUnmounted } from "vue";
import { Button, Empty } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const {
  IconPlus,
  IconCheck,
  IconX,
  IconChevronDown,
  IconClock,
  IconArrowLeft,
  IconAlertCircle,
  IconCheckCircle,
} = Icons;
const navigate = useNavigate();

const hairline = `color-mix(in srgb, ${brand.neutralColor} 30%, transparent)`;
const softFill = `color-mix(in srgb, ${brand.neutralColor} 7%, ${brand.backgroundColor})`;
const fg = { color: brand.primaryColor };
const muted = { color: brand.neutralColor };

const FACTS = [
  { label: "Notes in this browser", value: "14" },
  { label: "Text stored", value: "38 KB" },
  { label: "Last note saved", value: "Today, 09:42" },
  { label: "Oldest note", value: "3 Sep 2026" },
];

const KEPT = [
  "The text of every note, in this browser’s own storage",
  "Your edits, written down the moment you stop typing",
  "The list and its order, still here after you close the tab",
];

const NEVER = [
  "No account, no email address, no sign-in step",
  "Nothing travels to a server, an inbox or a cloud drive",
  "No sync to a second browser, a phone or a laptop",
  "No payment, no plan, no trial that runs out",
];

const QUESTIONS = [
  {
    id: "clear-data",
    q: "What happens if I clear my browser data?",
    a: "The notes go with it. Clearing site data, resetting the browser or removing it from this device deletes them for good. There is no backup to restore and no copy anywhere else. If a note matters beyond today, copy the text somewhere you keep things.",
  },
  {
    id: "phone",
    q: "Can I read these notes on my phone?",
    a: "No. Notes live in this one browser on this one device. Opening the app on another device gives you an empty list, not these notes. Export, import and sync are left out on purpose, so there is nothing to set up and nothing to leak.",
  },
  {
    id: "private",
    q: "Does it work in a private window?",
    a: "It runs, but a private window throws its storage away when you close it, so anything written there disappears with the window. Use a normal window for notes you want to keep.",
  },
  {
    id: "signin",
    q: "Do I need to sign in?",
    a: "There is no sign-in. The app opens straight onto your list: no account to create, no password to remember, nothing to recover when you forget one.",
  },
  {
    id: "cost",
    q: "What does this cost?",
    a: "Nothing, now or later. No subscription, no upgrade prompt, no paid tier holding a feature back. There is no server bill to pay, because your notes never leave this device.",
  },
];

const storageState = ref("ready");
const lastChecked = ref("Today, 09:42");
const openQuestion = ref("clear-data");
let checkTimer = null;

const STATUS = {
  ready: { word: "Saving here", icon: "ok" },
  checking: { word: "Checking", icon: "clock" },
  empty: { word: "Nothing stored", icon: "ok" },
  blocked: { word: "Blocked", icon: "alert" },
  error: { word: "Check failed", icon: "alert" },
};

const status = computed(() => STATUS[storageState.value]);

function runCheck(result) {
  clearTimeout(checkTimer);
  const target = result || "ready";
  storageState.value = "checking";
  checkTimer = setTimeout(() => {
    storageState.value = target;
    lastChecked.value = "just now";
  }, 700);
}

function preview(s) {
  clearTimeout(checkTimer);
  storageState.value = s;
}

function toggle(id) {
  openQuestion.value = openQuestion.value === id ? null : id;
}

onUnmounted(() => clearTimeout(checkTimer));
</script>

<template>
  <div
    class="mx-auto w-full max-w-[640px] px-5 py-5"
    :style="{
      fontFamily: brand.fontBody,
      backgroundColor: brand.backgroundColor,
      color: brand.primaryColor,
    }"
  >
    <!-- Page header -->
    <header class="flex flex-wrap items-start justify-between gap-2">
      <div>
        <h1 class="text-xl font-semibold tracking-tight" :style="{ fontFamily: brand.fontHeading }">
          About this app
        </h1>
        <p class="mt-1 text-sm" :style="muted">notes vue flask: plain text, kept on this device</p>
      </div>
      <Button
        class="min-h-[44px] rounded-full px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
        :style="{
          backgroundColor: brand.primaryColor,
          color: brand.backgroundColor,
          outlineColor: brand.primaryColor,
        }"
        @click="navigate('notes')"
      >
        <IconArrowLeft class="mr-1.5 h-4 w-4" aria-hidden="true" />
        Back to my notes
      </Button>
    </header>

    <!-- Lead statement: the one thing this screen exists to say -->
    <p class="mt-5 text-lg leading-relaxed" :style="fg">
      Your notes are written into this browser, on this device, and nowhere else. That keeps them
      private and free. It also means they can be lost.
    </p>

    <!-- Storage panel -->
    <section
      class="mt-5 rounded-[12px] border"
      :style="{ borderColor: hairline }"
      aria-labelledby="storage-heading"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b p-5"
        :style="{ borderColor: hairline }"
      >
        <h2
          id="storage-heading"
          class="text-base font-semibold"
          :style="{ fontFamily: brand.fontHeading }"
        >
          Storage on this device
        </h2>
        <span
          class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
          :style="{ borderColor: hairline, backgroundColor: softFill }"
        >
          <IconCheckCircle v-if="status.icon === 'ok'" class="h-4 w-4" aria-hidden="true" />
          <IconClock v-else-if="status.icon === 'clock'" class="h-4 w-4" aria-hidden="true" />
          <IconAlertCircle v-else class="h-4 w-4" aria-hidden="true" />
          {{ status.word }}
        </span>
      </div>

      <!-- checking -->
      <div v-if="storageState === 'checking'" class="p-5" aria-busy="true">
        <p class="sr-only">Checking this browser&rsquo;s storage</p>
        <dl class="divide-y" :style="{ borderColor: hairline }">
          <div v-for="f in FACTS" :key="f.label" class="flex items-center justify-between py-2.5">
            <dt
              class="h-4 w-40 animate-pulse rounded-full"
              :style="{ backgroundColor: softFill }"
            ></dt>
            <dd
              class="h-4 w-16 animate-pulse rounded-full"
              :style="{ backgroundColor: softFill }"
            ></dd>
          </div>
        </dl>
      </div>

      <!-- first use: nothing stored yet -->
      <div v-else-if="storageState === 'empty'" class="p-5">
        <Empty
          title="Nothing is stored here yet"
          description="This browser has no notes in it. The first note you write is saved here as you type, and stays until you delete it or clear your browser data."
        >
          <template #action>
            <Button
              class="min-h-[44px] rounded-full px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              :style="{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                outlineColor: brand.primaryColor,
              }"
              @click="navigate('note')"
            >
              <IconPlus class="mr-1.5 h-4 w-4" aria-hidden="true" />
              Write the first note
            </Button>
          </template>
        </Empty>
      </div>

      <!-- storage switched off for this page -->
      <div v-else-if="storageState === 'blocked'" class="p-5">
        <h3 class="flex items-center gap-1.5 text-base font-semibold">
          <IconAlertCircle class="h-4 w-4" aria-hidden="true" />
          This browser is not letting the app save
        </h3>
        <p class="mt-2 text-base leading-relaxed" :style="muted">
          Site data is switched off for this page, so notes cannot be written down and anything
          typed now is gone when the tab closes. Allow site data for this page in your browser
          settings, or open the app in a normal window, then check again.
        </p>
        <Button
          class="mt-5 min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          :style="{
            borderColor: hairline,
            color: brand.primaryColor,
            outlineColor: brand.primaryColor,
          }"
          @click="runCheck('ready')"
        >
          Check storage again
        </Button>
      </div>

      <!-- the check itself did not finish -->
      <div v-else-if="storageState === 'error'" class="p-5">
        <h3 class="flex items-center gap-1.5 text-base font-semibold">
          <IconAlertCircle class="h-4 w-4" aria-hidden="true" />
          The storage check stopped halfway
        </h3>
        <p class="mt-2 text-base leading-relaxed" :style="muted">
          The app could not read how much is stored. Nothing was changed and your notes are still in
          this browser. Run the check again, and if it keeps stopping, reload the page.
        </p>
        <Button
          class="mt-5 min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          :style="{
            borderColor: hairline,
            color: brand.primaryColor,
            outlineColor: brand.primaryColor,
          }"
          @click="runCheck('ready')"
        >
          Try the check again
        </Button>
      </div>

      <!-- ready -->
      <div v-else class="p-5">
        <dl class="divide-y" :style="{ borderColor: hairline, fontVariantNumeric: 'tabular-nums' }">
          <div
            v-for="f in FACTS"
            :key="f.label"
            class="flex items-baseline justify-between gap-2 py-2.5"
          >
            <dt class="text-sm" :style="muted">{{ f.label }}</dt>
            <dd class="text-base font-medium">{{ f.value }}</dd>
          </div>
        </dl>
        <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p class="text-xs" :style="muted">Checked {{ lastChecked }}</p>
          <Button
            class="min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
            :style="{
              borderColor: hairline,
              color: brand.primaryColor,
              outlineColor: brand.primaryColor,
            }"
            @click="runCheck('ready')"
          >
            Check storage again
          </Button>
        </div>
      </div>
    </section>

    <!-- Signature ledger: what stays, what never happens -->
    <section class="mt-5" aria-labelledby="ledger-heading">
      <h2
        id="ledger-heading"
        class="text-base font-semibold"
        :style="{ fontFamily: brand.fontHeading }"
      >
        What this app does, and what it never does
      </h2>
      <div class="mt-2 grid gap-5 sm:grid-cols-2">
        <div class="rounded-[12px] border p-5" :style="{ borderColor: hairline }">
          <h3 class="text-sm font-semibold">Kept in this browser</h3>
          <ul class="mt-2 space-y-2">
            <li v-for="item in KEPT" :key="item" class="flex gap-1.5 text-sm leading-relaxed">
              <span
                class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                :style="{ borderColor: hairline }"
              >
                <IconCheck class="h-3 w-3" aria-hidden="true" />
              </span>
              <span><span class="sr-only">Yes: </span>{{ item }}</span>
            </li>
          </ul>
        </div>
        <div
          class="rounded-[12px] border p-5"
          :style="{ borderColor: hairline, backgroundColor: softFill }"
        >
          <h3 class="text-sm font-semibold">Never happens</h3>
          <ul class="mt-2 space-y-2">
            <li v-for="item in NEVER" :key="item" class="flex gap-1.5 text-sm leading-relaxed">
              <span
                class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                :style="{ borderColor: hairline }"
              >
                <IconX class="h-3 w-3" aria-hidden="true" />
              </span>
              <span><span class="sr-only">No: </span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Questions -->
    <section class="mt-5" aria-labelledby="questions-heading">
      <h2
        id="questions-heading"
        class="text-base font-semibold"
        :style="{ fontFamily: brand.fontHeading }"
      >
        Questions worth answering before you trust it
      </h2>
      <ul class="mt-2 divide-y border-y" :style="{ borderColor: hairline }">
        <li v-for="item in QUESTIONS" :key="item.id" :style="{ borderColor: hairline }">
          <h3>
            <button
              type="button"
              class="flex min-h-[44px] w-full items-center justify-between gap-2 py-2.5 text-left text-base font-medium transition-opacity duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              :style="{ outlineColor: brand.primaryColor }"
              :aria-expanded="openQuestion === item.id"
              :aria-controls="'answer-' + item.id"
              @click="toggle(item.id)"
            >
              {{ item.q }}
              <IconChevronDown
                class="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
                :style="{ transform: openQuestion === item.id ? 'rotate(180deg)' : 'rotate(0deg)' }"
                aria-hidden="true"
              />
            </button>
          </h3>
          <div
            class="grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
            :style="{ gridTemplateRows: openQuestion === item.id ? '1fr' : '0fr' }"
          >
            <div
              :id="'answer-' + item.id"
              class="overflow-hidden"
              :style="{ visibility: openQuestion === item.id ? 'visible' : 'hidden' }"
            >
              <p class="pb-5 pr-5 text-base leading-relaxed" :style="muted">{{ item.a }}</p>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <!-- Footer -->
    <footer class="mt-5 pt-5">
      <div class="border-t pt-5" :style="{ borderColor: hairline }">
        <p class="text-sm leading-relaxed" :style="muted">
          notes vue flask. Plain text only, saved in this browser, free to use. Lose the browser
          data and you lose the notes: that trade is the whole app.
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-2">
          <Button
            class="min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
            :style="{
              borderColor: hairline,
              color: brand.primaryColor,
              outlineColor: brand.primaryColor,
            }"
            @click="navigate('notes')"
          >
            All notes
          </Button>
          <Button
            class="min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
            :style="{
              borderColor: hairline,
              color: brand.primaryColor,
              outlineColor: brand.primaryColor,
            }"
            @click="navigate('note')"
          >
            <IconPlus class="mr-1.5 h-4 w-4" aria-hidden="true" />
            New note
          </Button>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <p id="preview-label" class="text-xs" :style="muted">Preview the storage panel:</p>
          <div class="flex flex-wrap gap-1" role="group" aria-labelledby="preview-label">
            <button
              v-for="s in ['ready', 'checking', 'empty', 'blocked', 'error']"
              :key="s"
              type="button"
              class="rounded-full border px-2.5 py-1 text-xs transition-colors duration-100 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              :style="
                storageState === s
                  ? {
                      borderColor: brand.primaryColor,
                      backgroundColor: brand.primaryColor,
                      color: brand.backgroundColor,
                      outlineColor: brand.primaryColor,
                    }
                  : {
                      borderColor: hairline,
                      color: brand.neutralColor,
                      outlineColor: brand.primaryColor,
                    }
              "
              :aria-pressed="storageState === s"
              @click="preview(s)"
            >
              {{ s }}
            </button>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
