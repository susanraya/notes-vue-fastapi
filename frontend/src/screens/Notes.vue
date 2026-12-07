<script setup>
/* eslint-disable @typescript-eslint/no-unused-vars -- generated imports, matched generously */
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import { Select } from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { seedNotes, deleteNote, searchNotes } from "@/lib/notesStore";

const { IconX, IconAlertCircle, IconCheckCircle } = Icons;
const navigate = useNavigate();

const PRODUCT = "Private notes, this browser only";
const SCREEN = "Notes";
const STORAGE_NOTICE =
  "Notes stay only in this browser, on this device. There is no account, no backup, no export and no cross-device sync, so clearing your browser data, or opening this app in another browser or device, will not show these notes.";
const TODAY = "2026-12-07";
const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

const rule = `2px solid ${brand.primaryColor}`;
const hair = `1px solid ${mix(brand.primaryColor, 16)}`;
const focusable =
  "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const SEED = [
  {
    id: "n-41",
    title: "Boiler service, Kieran",
    content:
      "Kieran rang back. Annual service booked for Tue 15 Dec, 08:00 to 10:00. Quote is 118 pounds, card on the day. Manual is in the hall cupboard behind the paint tins.",
    created_at: "2026-11-28T18:05",
    updated_at: "2026-12-07T09:42",
  },
  {
    id: "n-39",
    title: "Meter readings, flat 2B",
    content:
      "Electric 48211, gas 09873, both taken on 1 Dec. Last quarter electric read 47984, so about 227 units in three months. Send them before the 10th.",
    created_at: "2026-12-01T07:20",
    updated_at: "2026-12-06T21:10",
  },
  {
    id: "n-44",
    title: "Sourdough timings that worked",
    content:
      "Mix at 09:00, fold every 45 minutes until 12:00, shape at 18:00, fridge overnight, bake 07:30 at 240C with the lid on for 20 minutes.",
    created_at: "2026-12-05T08:12",
    updated_at: "2026-12-05T19:55",
  },
  {
    id: "n-37",
    title: "Things to say at the review",
    content:
      "Led the import tooling since March. Ask about the training budget before it resets in April. Do not open with the salary line, leave it for the end.",
    created_at: "2026-11-30T12:40",
    updated_at: "2026-12-03T07:28",
  },
  {
    id: "n-33",
    title: "Bike parts to order",
    content:
      "36 hole rear wheel, 11-34 cassette, two brake cable inners. The shop on Mill Lane had the cassette for 42 pounds, Westley wanted 51 for the same one.",
    created_at: "2026-11-21T16:30",
    updated_at: "2026-12-01T13:04",
  },
  {
    id: "n-30",
    title: "Train to Durham, 19 Dec",
    content:
      "09:12 from Kings Cross, coach C seat 41A. Booking reference is in the email, not written here. Leave the flat by 08:15 to be safe.",
    created_at: "2026-11-18T20:02",
    updated_at: "2026-11-27T10:16",
  },
  {
    id: "n-26",
    title: "Grandad on the Leith docks",
    content:
      "Write it down before it goes. He was sixteen, nightshift, the crane driver called every lad by his mother's name. Ask him which winter that was.",
    created_at: "2026-11-09T22:48",
    updated_at: "2026-11-19T09:03",
  },
  {
    id: "n-22",
    title: "Reading list for winter",
    content:
      "Out now: The Hare with Amber Eyes. Hold placed on Piranesi, four ahead of me. Mum says the Mantel essays next, the library has two copies.",
    created_at: "2026-10-30T19:14",
    updated_at: "2026-11-12T18:37",
  },
  {
    id: "n-17",
    title: "Words for Ellen's toast",
    content:
      "Under three minutes. Start with the ferry in the rain, end with the allotment and the shed key. No jokes about the car, she has heard them all.",
    created_at: "2026-10-22T21:05",
    updated_at: "2026-11-02T16:21",
  },
];

const VIEWS = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
];

const PAGE_SIZE = 8;

const notes = ref(seedNotes(SEED));
const view = ref("all");
const query = ref("");
const picked = ref([]);
const page = ref(1);
const store = ref("loading");
const confirming = ref(false);
const confirmShown = ref(false);
const notice = ref("");
const confirmButton = ref(null);

let loadTimer = null;
onMounted(() => {
  loadTimer = setTimeout(() => {
    store.value = "ready";
  }, 420);
});
onUnmounted(() => {
  if (loadTimer) clearTimeout(loadTimer);
});

const fmtDay = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d} ${MONTHS[Number(m) - 1]}`;
};
const fmtStamp = (iso) => `${fmtDay(iso)} ${iso.slice(11, 16)}`;
const daysSince = (iso) =>
  Math.round((new Date(`${TODAY}T00:00:00`) - new Date(`${iso.slice(0, 10)}T00:00:00`)) / 86400000);
const wordCount = (text) => text.trim().split(/\s+/).length;

const inView = (note) => {
  if (view.value === "all") return true;
  const age = daysSince(note.updated_at);
  if (view.value === "today") return age <= 0;
  return age <= Number(view.value);
};

// AC-011 / AC-012: notes.value is already most-recently-edited first (the notes
// store sorts it that way), so filtering keeps that order with no resort here.
// AC-014 / AC-016: search filters live as query changes; a blank query (cleared
// field) leaves the full, recency-ordered list untouched.
const filtered = computed(() => searchNotes(notes.value.filter(inView), query.value));

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));
const rows = computed(() =>
  filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE),
);

const stage = computed(() => {
  if (store.value === "loading") return "loading";
  if (store.value === "error") return "error";
  if (!notes.value.length) return "first";
  if (!filtered.value.length) return "none";
  return "ready";
});

const countLabel = computed(() => {
  if (picked.value.length) return `${picked.value.length} selected`;
  const n = filtered.value.length;
  return n === 1 ? "1 note" : `${n} notes`;
});

watch([query, view], () => {
  page.value = 1;
});
watch(pageCount, (n) => {
  if (page.value > n) page.value = n;
});

const toggle = (id) => {
  picked.value = picked.value.includes(id)
    ? picked.value.filter((p) => p !== id)
    : [...picked.value, id];
};

const askDelete = () => {
  if (!picked.value.length) return;
  notice.value = "";
  confirming.value = true;
  nextTick(() => {
    confirmShown.value = true;
    if (confirmButton.value) confirmButton.value.focus();
  });
};

const cancelDelete = () => {
  confirmShown.value = false;
  confirming.value = false;
};

const runDelete = () => {
  const count = picked.value.length;
  picked.value.forEach((id) => deleteNote(id));
  notes.value = notes.value.filter((n) => !picked.value.includes(n.id));
  picked.value = [];
  confirmShown.value = false;
  confirming.value = false;
  notice.value =
    count === 1 ? "1 note deleted from this browser." : `${count} notes deleted from this browser.`;
};

const retryStore = () => {
  store.value = "loading";
  loadTimer = setTimeout(() => {
    store.value = "ready";
  }, 420);
};

const clearSearch = () => {
  query.value = "";
};
</script>

<template>
  <div
    class="bg-white"
    style="color: var(--x)"
    :style="{ color: brand.primaryColor, fontFamily: brand.fontBody }"
  >
    <div
      class="flex flex-wrap items-end justify-between gap-4 pb-4"
      :style="{ borderBottom: rule }"
    >
      <div>
        <p
          class="text-[11px] font-bold uppercase tracking-[0.18em]"
          :style="{ color: brand.neutralColor }"
        >
          {{ PRODUCT }}
        </p>
        <h1
          class="mt-1 text-3xl font-bold tracking-tight"
          :style="{ fontFamily: brand.fontHeading }"
        >
          {{ SCREEN }}
        </h1>
      </div>
      <button
        type="button"
        :class="['h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white', focusable]"
        :style="{
          backgroundColor: brand.primaryColor,
          borderRadius: brand.radius,
          outlineColor: brand.accentColor,
        }"
        @click="navigate('note')"
      >
        + New note
      </button>
    </div>

    <p
      class="mt-3 flex items-start gap-2 text-[13px] leading-relaxed"
      :style="{ color: brand.neutralColor }"
    >
      <IconAlertCircle
        class="mt-0.5 h-4 w-4 shrink-0"
        aria-hidden="true"
        :style="{ color: brand.neutralColor }"
      />
      <span>{{ STORAGE_NOTICE }}</span>
    </p>

    <div class="flex flex-wrap items-center gap-4 py-4">
      <div
        role="group"
        aria-label="Filter by when a note was last edited"
        class="flex w-full overflow-x-auto sm:w-auto"
        :style="{ border: rule, borderRadius: brand.radius }"
      >
        <button
          v-for="(v, i) in VIEWS"
          :key="v.key"
          type="button"
          :aria-pressed="view === v.key"
          :class="['h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]', focusable]"
          :style="{
            borderLeft: i ? rule : 'none',
            backgroundColor: view === v.key ? brand.primaryColor : '#fff',
            color: view === v.key ? '#fff' : brand.primaryColor,
            outlineColor: brand.accentColor,
          }"
          @click="view = v.key"
        >
          {{ v.label }}
        </button>
      </div>
      <label for="corp-search" class="sr-only">Search note text</label>
      <input
        id="corp-search"
        v-model="query"
        type="search"
        placeholder="Search titles and note text"
        :class="['h-9 w-full bg-white px-3 text-sm sm:w-72', focusable]"
        :style="{ border: rule, borderRadius: brand.radius, outlineColor: brand.accentColor }"
      />
      <p class="ml-auto text-xs font-semibold tabular-nums" aria-live="polite">{{ countLabel }}</p>
      <button
        type="button"
        :disabled="!picked.length"
        :class="[
          'h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-30',
          focusable,
        ]"
        :style="{
          border: rule,
          borderRadius: brand.radius,
          color: picked.length ? brand.accentColor : brand.primaryColor,
          outlineColor: brand.accentColor,
        }"
        @click="askDelete"
      >
        Delete
      </button>
    </div>

    <div
      v-if="confirming"
      role="alertdialog"
      aria-label="Confirm deleting notes"
      class="mb-4 flex flex-wrap items-center gap-3 p-3 transition-all duration-150 motion-reduce:transition-none"
      :class="confirmShown ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'"
      :style="{
        border: rule,
        borderLeft: `6px solid ${brand.accentColor}`,
        borderRadius: brand.radius,
      }"
      @keydown.esc="cancelDelete"
    >
      <IconAlertCircle
        class="h-4 w-4 shrink-0"
        aria-hidden="true"
        :style="{ color: brand.accentColor }"
      />
      <p class="text-[13px] font-semibold">
        Delete {{ picked.length === 1 ? "this note" : picked.length + " notes" }}? They live only in
        this browser and there is no backup, so this cannot be undone.
      </p>
      <span class="ml-auto flex gap-2">
        <button
          type="button"
          :class="['h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]', focusable]"
          :style="{ border: rule, borderRadius: brand.radius, outlineColor: brand.accentColor }"
          @click="cancelDelete"
        >
          Keep them
        </button>
        <button
          ref="confirmButton"
          type="button"
          :class="['h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white', focusable]"
          :style="{
            backgroundColor: brand.accentColor,
            borderRadius: brand.radius,
            outlineColor: brand.primaryColor,
          }"
          @click="runDelete"
        >
          Delete {{ picked.length === 1 ? "note" : picked.length + " notes" }}
        </button>
      </span>
    </div>

    <div
      v-if="notice"
      role="status"
      class="mb-4 flex items-center gap-3 px-3 py-2 text-[13px] font-semibold"
      :style="{ border: hair, borderRadius: brand.radius }"
    >
      <IconCheckCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{{ notice }}</span>
      <button
        type="button"
        aria-label="Dismiss this message"
        :class="['ml-auto flex h-9 w-9 items-center justify-center', focusable]"
        :style="{ borderRadius: brand.radius, outlineColor: brand.accentColor }"
        @click="notice = ''"
      >
        <IconX class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[560px] text-[13px]" :style="{ borderTop: rule }">
        <caption class="sr-only">
          All notes, most recently edited first
        </caption>
        <thead>
          <tr
            class="text-left text-[11px] uppercase tracking-[0.14em]"
            :style="{ borderBottom: rule, color: brand.neutralColor }"
          >
            <th scope="col" class="w-8 py-2"><span class="sr-only">Select</span></th>
            <th scope="col" class="py-2 font-bold">Title</th>
            <th scope="col" class="hidden py-2 font-bold md:table-cell">First line</th>
            <th scope="col" class="hidden py-2 font-bold lg:table-cell">Created</th>
            <th scope="col" class="py-2 font-bold">Edited</th>
            <th scope="col" class="py-2 text-right font-bold">Words</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="stage === 'loading'">
            <tr v-for="i in 6" :key="'sk-' + i" :style="{ borderBottom: hair }">
              <td class="py-3">
                <span
                  class="block h-3 w-3 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 12) }"
                ></span>
              </td>
              <td class="py-3">
                <span
                  class="block h-3 w-40 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 12) }"
                ></span>
              </td>
              <td class="hidden py-3 md:table-cell">
                <span
                  class="block h-3 w-56 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 8) }"
                ></span>
              </td>
              <td class="hidden py-3 lg:table-cell">
                <span
                  class="block h-3 w-16 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 8) }"
                ></span>
              </td>
              <td class="py-3">
                <span
                  class="block h-3 w-24 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 8) }"
                ></span>
              </td>
              <td class="py-3">
                <span
                  class="ml-auto block h-3 w-8 animate-pulse motion-reduce:animate-none"
                  :style="{ backgroundColor: mix(brand.primaryColor, 8) }"
                ></span>
              </td>
            </tr>
          </template>
          <tr v-else-if="stage !== 'ready'">
            <td colspan="6" class="py-10 text-center" :style="{ borderBottom: hair }">
              <template v-if="stage === 'error'">
                <p class="text-sm font-bold">This browser would not open the note store.</p>
                <p class="mx-auto mt-1 max-w-md text-[13px]" :style="{ color: brand.neutralColor }">
                  Private windows and blocked site data both stop notes from loading. Your typed
                  search is still here.
                </p>
                <button
                  type="button"
                  :class="[
                    'mt-4 h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]',
                    focusable,
                  ]"
                  :style="{
                    border: rule,
                    borderRadius: brand.radius,
                    outlineColor: brand.accentColor,
                  }"
                  @click="retryStore"
                >
                  Try reading the store again
                </button>
              </template>
              <template v-else-if="stage === 'first'">
                <p class="text-sm font-bold">Nothing written yet.</p>
                <p class="mx-auto mt-1 max-w-md text-[13px]" :style="{ color: brand.neutralColor }">
                  Notes are plain text and are kept in this browser on this device. Start one and it
                  lands at the top of this list.
                </p>
                <button
                  type="button"
                  :class="[
                    'mt-4 h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white',
                    focusable,
                  ]"
                  :style="{
                    backgroundColor: brand.primaryColor,
                    borderRadius: brand.radius,
                    outlineColor: brand.accentColor,
                  }"
                  @click="navigate('note')"
                >
                  Write your first note
                </button>
              </template>
              <template v-else>
                <p class="text-sm font-bold">
                  No note contains “{{ query || VIEWS.find((v) => v.key === view).label }}”.
                </p>
                <p class="mx-auto mt-1 max-w-md text-[13px]" :style="{ color: brand.neutralColor }">
                  Search reads the title and the full text of every note. Clear it to see all
                  {{ notes.length }} notes again.
                </p>
                <button
                  type="button"
                  :class="[
                    'mt-4 h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]',
                    focusable,
                  ]"
                  :style="{
                    border: rule,
                    borderRadius: brand.radius,
                    outlineColor: brand.accentColor,
                  }"
                  @click="clearSearch"
                >
                  Clear search
                </button>
              </template>
            </td>
          </tr>
          <tr
            v-for="n in rows"
            :key="n.id"
            class="transition-colors duration-100 hover:bg-black/[0.03] motion-reduce:transition-none"
            :style="{
              borderBottom: hair,
              backgroundColor: picked.includes(n.id) ? mix(brand.primaryColor, 6) : undefined,
            }"
          >
            <td class="py-2">
              <input
                type="checkbox"
                :aria-label="`Select ${n.title}`"
                :checked="picked.includes(n.id)"
                :class="focusable"
                :style="{ accentColor: brand.primaryColor, outlineColor: brand.accentColor }"
                @change="toggle(n.id)"
              />
            </td>
            <td class="py-2 font-semibold">
              <button
                type="button"
                :class="['text-left underline-offset-4 hover:underline', focusable]"
                :style="{ outlineColor: brand.accentColor }"
                @click="navigate('note')"
              >
                {{ n.title }}
              </button>
            </td>
            <td class="hidden py-2 md:table-cell" :style="{ color: brand.neutralColor }">
              <span class="block max-w-[32ch] truncate lg:max-w-[46ch]">{{ n.content }}</span>
            </td>
            <td
              class="hidden py-2 tabular-nums lg:table-cell"
              :style="{ color: brand.neutralColor }"
            >
              {{ fmtDay(n.created_at) }}
            </td>
            <td class="py-2 tabular-nums">{{ fmtStamp(n.updated_at) }}</td>
            <td class="py-2 text-right font-semibold tabular-nums">{{ wordCount(n.content) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs font-semibold tabular-nums"
    >
      <span class="flex items-center gap-4">
        <span>Page {{ page }} of {{ pageCount }}</span>
        <button
          type="button"
          :class="['h-8 underline underline-offset-4', focusable]"
          :style="{ outlineColor: brand.accentColor }"
          @click="navigate('help')"
        >
          How storage works
        </button>
      </span>
      <span class="flex gap-2">
        <button
          type="button"
          :disabled="page <= 1"
          :class="['h-8 px-3 font-bold uppercase disabled:opacity-30', focusable]"
          :style="{ border: rule, borderRadius: brand.radius, outlineColor: brand.accentColor }"
          aria-label="Previous page of notes"
          @click="page = Math.max(1, page - 1)"
        >
          Prev
        </button>
        <button
          type="button"
          :disabled="page >= pageCount"
          :class="['h-8 px-3 font-bold uppercase disabled:opacity-30', focusable]"
          :style="{ border: rule, borderRadius: brand.radius, outlineColor: brand.accentColor }"
          aria-label="Next page of notes"
          @click="page = Math.min(pageCount, page + 1)"
        >
          Next
        </button>
      </span>
    </div>
  </div>
</template>
