<script>
  import { fetchApodRange } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, daysBetween, APOD_MIN_DATE } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';

  let { onOpenDate = null, onOpenSettings = null } = $props();

  let startDate = $state(addDays(todayStr(), -6));
  let endDate = $state(todayStr());
  let status = $state('idle'); // idle | loading | ready | empty | error
  let errorMsg = $state('');
  let formError = $state('');
  let images = $state([]);

  const QUICK_RANGES = [
    { days: 7, label: 'Last 7 days' },
    { days: 14, label: 'Last 14 days' },
    { days: 30, label: 'Last 30 days' }
  ];

  async function load(e) {
    e?.preventDefault();
    formError = '';
    if (!startDate || !endDate) {
      formError = 'Please select both start and end dates.';
      return;
    }
    if (endDate < startDate) {
      formError = 'End date must be after the start date.';
      return;
    }
    if (daysBetween(startDate, endDate) > 30) {
      formError = 'Please choose a range of 30 days or less — the archive loads one image per day.';
      return;
    }
    status = 'loading';
    errorMsg = '';
    try {
      images = await fetchApodRange(startDate, endDate);
      status = images.length ? 'ready' : 'empty';
    } catch (err) {
      status = 'error';
      errorMsg = err.message || 'Unable to load the gallery.';
    }
  }

  function quickRange(days) {
    startDate = addDays(todayStr(), -(days - 1));
    endDate = todayStr();
    load();
  }

  function openCard(img) {
    onOpenDate?.(img.date);
  }

  function onCardKey(e, img) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCard(img);
    }
  }
</script>

<section class="section" aria-labelledby="gallery-heading">
  <header class="section-head blueprint">
    <div>
      <p class="eyebrow">Archive · APOD history</p>
      <h1 id="gallery-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
        Past Images Gallery
      </h1>
      <p class="mt-1.5 max-w-xl text-sm text-muted-foreground">
        Browse previous Astronomy Pictures of the Day. Pick a range of up to 30 days.
      </p>
    </div>
    <p class="section-meta">Max range<br />30 days</p>
  </header>

  <form class="filters" onsubmit={load}>
    <div class="flex flex-col gap-2">
      <Label for="galleryStart" class="font-mono text-[0.625rem] tracking-[0.14em] text-muted-2 uppercase">
        Start date
      </Label>
      <Input id="galleryStart" type="date" min={APOD_MIN_DATE} max={todayStr()} bind:value={startDate} />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="galleryEnd" class="font-mono text-[0.625rem] tracking-[0.14em] text-muted-2 uppercase">
        End date
      </Label>
      <Input id="galleryEnd" type="date" min={APOD_MIN_DATE} max={todayStr()} bind:value={endDate} />
    </div>
    <Button type="submit" disabled={status === 'loading'}>
      {status === 'loading' ? 'Loading…' : 'Load gallery'}
    </Button>
    <div class="col-span-full flex flex-wrap items-center gap-2">
      <span class="mr-1 font-mono text-[0.625rem] tracking-[0.14em] text-muted-2 uppercase">Quick range</span>
      {#each QUICK_RANGES as r (r.days)}
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="rounded-full"
          disabled={status === 'loading'}
          onclick={() => quickRange(r.days)}
        >
          {r.label}
        </Button>
      {/each}
    </div>
    {#if formError}
      <Alert variant="destructive" class="col-span-full py-2.5" role="alert">
        <AlertDescription class="text-xs">{formError}</AlertDescription>
      </Alert>
    {:else}
      <p class="col-span-full text-xs text-muted-2">
        Tip: click any image to open it as the featured picture.
      </p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="skeletons" />
    <p class="mt-4 text-center text-sm text-muted-foreground" role="status">Fetching images from NASA…</p>
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} actionLabel="Open Settings" onAction={onOpenSettings} />
  {:else if status === 'empty'}
    <States
      kind="empty"
      title="No images found"
      text="No images found for this date range. Try selecting different dates — the archive starts from June 16, 1995."
    />
  {:else if status === 'ready'}
    <div class="mb-3 flex items-baseline justify-between gap-3 px-0.5">
      <h2 class="text-[0.9375rem] font-semibold tracking-[-0.01em]">
        {images.length} {images.length === 1 ? 'image' : 'images'}
      </h2>
      <p class="shrink-0 text-[0.6875rem] text-muted-2 tabular">
        {formatDisplayDate(startDate)} — {formatDisplayDate(endDate)}
      </p>
    </div>
    <div class="grid-cards">
      {#each images as img (img.date)}
        <Card
          role="button"
          tabindex="0"
          aria-label={`View ${img.title} from ${formatDisplayDate(img.date)}`}
          class="group cursor-pointer gap-0 overflow-hidden rounded-lg p-0 transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-ring"
          onclick={() => openCard(img)}
          onkeydown={(e) => onCardKey(e, img)}
        >
          <div class="relative overflow-hidden">
            <img
              class="aspect-16/10 w-full bg-black object-cover"
              src={img.url}
              alt={img.title}
              loading="lazy"
            />
            <span
              class="absolute right-3 bottom-3 grid size-7 translate-y-1 place-items-center rounded-full bg-accent text-accent-ink opacity-0 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100"
              aria-hidden="true"
            >
              <ArrowRightIcon class="size-4" />
            </span>
          </div>
          <div class="flex flex-col gap-1 p-3.5">
            <p class="font-mono text-[0.625rem] tracking-[0.12em] text-muted-2 uppercase tabular">
              {formatDisplayDate(img.date)}
            </p>
            <p class="line-clamp-2 text-[0.8125rem] leading-snug font-medium">{img.title}</p>
          </div>
        </Card>
      {/each}
    </div>
  {:else}
    <States
      kind="empty"
      title="Ready to explore"
      text="Choose a date range above and load the gallery to browse the archive."
    />
  {/if}
</section>
