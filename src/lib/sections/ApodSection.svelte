<script>
  import { onMount } from 'svelte';
  import { fetchApod } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, APOD_MIN_DATE } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Kbd } from '$lib/components/ui/kbd/index.js';
  import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
  import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
  import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
  import PlayIcon from '@lucide/svelte/icons/play';
  import CalendarIcon from '@lucide/svelte/icons/calendar';
  import { Input } from '$lib/components/ui/input/index.js';

  let { initialDate = null, onDateChange = null, onOpenSettings = null } = $props();

  let status = $state('loading'); // loading | ready | error
  let errorMsg = $state('');
  let apod = $state(null);
  let currentDate = $state(todayStr());

  const isToday = $derived(currentDate >= todayStr());
  const isMin = $derived(currentDate <= APOD_MIN_DATE);

  async function load(dateStr) {
    currentDate = dateStr;
    status = 'loading';
    errorMsg = '';
    try {
      const data = await fetchApod(dateStr === todayStr() ? null : dateStr);
      apod = data;
      currentDate = data.date || dateStr;
      status = 'ready';
      onDateChange?.(currentDate);
    } catch (err) {
      status = 'error';
      errorMsg = err.message || 'Unable to load the image.';
    }
  }

  function prev() {
    const d = addDays(currentDate, -1);
    if (d >= APOD_MIN_DATE) load(d);
  }
  function next() {
    const d = addDays(currentDate, 1);
    if (d <= todayStr()) load(d);
  }

  // Jump to an arbitrary archive date (e.g. 2017-02-02) from the timeline field.
  function onDatePicked(e) {
    const v = e.currentTarget.value;
    if (!v) {
      // Ignore a cleared field — snap back to the date we're showing.
      e.currentTarget.value = currentDate;
      return;
    }
    if (v < APOD_MIN_DATE || v > todayStr()) {
      e.currentTarget.value = currentDate;
      return;
    }
    if (v !== currentDate) load(v);
  }

  // Keyboard navigation while this section is visible.
  function onKey(e) {
    if (e.target.matches('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  }

  onMount(() => {
    load(initialDate || todayStr());
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
</script>

<section class="section" aria-labelledby="apod-heading">
  <header class="section-head blueprint">
    <div>
      <h1 id="apod-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
        Today's Image
      </h1>
      <p class="mt-1.5 max-w-xl text-sm text-muted-foreground">
        A different image of our universe each day, with an explanation written by a professional astronomer.
      </p>
    </div>
    <p class="section-meta tabular">Archive since<br />June 16, 1995</p>
  </header>

  {#if status === 'loading'}
    <States kind="loading" text="Fetching today's image from NASA…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={() => load(currentDate)} actionLabel="Open Settings" onAction={onOpenSettings} />
  {:else if apod}
    <article class="apod-hero">
      <div class="apod-media">
        {#if apod.media_type === 'image'}
          <img src={apod.url} alt={apod.title || 'Astronomy Picture of the Day'} loading="eager" />
        {:else if apod.videoSrc && apod.videoSrc.includes('youtube.com/embed/')}
          <iframe
            class="absolute inset-0 h-full w-full border-0"
            src={apod.videoSrc}
            title={apod.title || 'Astronomy Picture of the Day video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        {:else if apod.videoSrc}
          <video class="apod-video" controls playsinline preload="metadata" poster={apod.hdurl || undefined}>
            <source src={apod.videoSrc} type="video/mp4" />
          </video>
        {:else}
          <!-- Fallback: no extractable source — poster frame linking out to NASA. -->
          <div class="relative h-full w-full">
            {#if apod.hdurl}
              <img
                src={apod.hdurl}
                alt={apod.title || 'Astronomy Picture of the Day'}
                loading="eager"
                class="h-full w-full object-cover opacity-60"
              />
            {/if}
            <a
              href={apod.permalink || apod.url}
              target="_blank"
              rel="noopener noreferrer"
              class="absolute inset-0 grid place-items-center"
              aria-label={`Watch "${apod.title || 'this picture'}" on NASA's site`}
            >
              <span
                class="inline-flex items-center gap-2 rounded-md bg-background/85 px-4 py-2.5 text-sm font-medium text-foreground backdrop-blur-sm"
              >
                <PlayIcon class="size-4 text-accent-foreground" aria-hidden="true" />
                Watch on NASA's site
              </span>
            </a>
          </div>
        {/if}
        <div class="apod-caption" class:apod-caption--top={apod.media_type !== 'image'}>
          <time
            class="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-accent-foreground"
            datetime={apod.date}
          >
            {formatDisplayDate(apod.date)}
          </time>
          {#if apod.copyright}
            <span class="text-right text-xs italic text-white/70">Credit: {apod.copyright}</span>
          {/if}
        </div>
      </div>

      <div class="apod-text flex min-w-0 flex-col gap-4 p-6 max-sm:p-5">
        <h2 class="text-xl font-semibold tracking-tight">{apod.title || 'Untitled'}</h2>
        <p class="flex-1 break-words text-sm leading-7 text-muted-foreground lg:columns-2 lg:gap-6">
          {apod.explanation || 'No description available.'}
        </p>
        <div class="flex flex-col gap-2 border-t border-line pt-4">
          {#if apod.media_type === 'image'}
            <Button class="w-full" href={apod.hdurl || apod.url} target="_blank" rel="noopener noreferrer">
              View full size
              <ExternalLinkIcon class="size-4" />
            </Button>
          {/if}
          <Button variant="outline" class="w-full" href={apod.url} target="_blank" rel="noopener noreferrer">
            Visit NASA
            <ExternalLinkIcon class="size-4" />
          </Button>
        </div>
      </div>
    </article>

    <!-- Timeline bar -->
    <nav
      class="mb-2 flex items-center justify-between gap-3.5 rounded-lg border border-line bg-surface p-2.5 max-sm:flex-wrap max-sm:justify-center"
      aria-label="Browse previous and next images"
    >
      <Button variant="ghost" onclick={prev} disabled={isMin} aria-label="Previous day" class="max-sm:px-2.5">
        <ChevronLeftIcon class="size-4" />
        <span class="max-sm:hidden">Previous</span>
      </Button>
      <div class="flex items-center gap-3 text-center max-sm:order-first max-sm:w-full">
        <span class="h-px w-8 bg-line-strong max-sm:hidden" aria-hidden="true"></span>
        <div>
          <span class="block font-mono text-[0.625rem] tracking-[0.16em] text-muted-2 uppercase">Showing</span>
          <Input
            type="date"
            value={currentDate}
            min={APOD_MIN_DATE}
            max={todayStr()}
            onchange={onDatePicked}
            aria-label="Jump to any date"
            class="mt-0.5 h-9 w-40 px-2 text-center font-mono text-sm font-semibold tabular-nums max-sm:w-36"
          />
        </div>
        <span class="h-px w-8 bg-line-strong max-sm:hidden" aria-hidden="true"></span>
      </div>
      <Button variant="ghost" onclick={next} disabled={isToday} aria-label="Next day" class="max-sm:px-2.5">
        <span class="max-sm:hidden">Next</span>
        <ChevronRightIcon class="size-4" />
      </Button>
    </nav>
    <p class="mt-2 text-center text-xs text-muted-2">
      Tip: use <Kbd class="mx-0.5">←</Kbd> <Kbd class="mx-0.5">→</Kbd> to browse days, or pick any date in the field above
    </p>
  {/if}
</section>
