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

<section class="section theme-apod" aria-labelledby="apod-heading">
  <header class="section-header-center mx-auto mb-9 max-w-2xl">
    <p class="eyebrow">Featured · Astronomy Picture of the Day</p>
    <h1 id="apod-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
      Today's Image
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground sm:text-lg">
      A different image or photograph of our fascinating universe is featured each day,
      along with a brief explanation written by a professional astronomer.
    </p>
  </header>

  {#if status === 'loading'}
    <States kind="loading" text="Fetching today's image from NASA…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={() => load(currentDate)} actionLabel="Open Settings" onAction={onOpenSettings} />
  {:else if apod}
    <article class="apod-hero">
      <div class="apod-media">
        {#if apod.media_type === 'video'}
          <iframe
            src={apod.url}
            title={apod.title || 'Astronomy Picture of the Day video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        {:else}
          <img src={apod.url} alt={apod.title || 'Astronomy Picture of the Day'} loading="eager" />
        {/if}
        <div class="apod-caption">
          <time
            class="rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 font-mono text-xs font-medium text-sky-200 backdrop-blur-md"
            datetime={apod.date}
          >
            {formatDisplayDate(apod.date)}
          </time>
          {#if apod.copyright}
            <span class="text-right text-xs italic text-white/70">Credit: {apod.copyright}</span>
          {/if}
        </div>
      </div>

      <div class="flex flex-col gap-4 p-7 max-sm:p-5">
        <h2 class="font-heading text-2xl font-bold tracking-tight text-balance">
          {apod.title || 'Untitled'}
        </h2>
        <p class="flex-1 text-sm leading-8 text-muted-foreground lg:columns-2 lg:gap-7 [&>*]:break-inside-avoid">
          {apod.explanation || 'No description available.'}
        </p>
        <div class="flex flex-col gap-2.5 border-t border-border pt-4">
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
      class="glass mb-3 flex items-center justify-between gap-3.5 p-3 max-sm:flex-wrap max-sm:justify-center"
      aria-label="Browse previous and next images"
    >
      <Button variant="ghost" onclick={prev} disabled={isMin} aria-label="Previous day" class="max-sm:px-2.5">
        <ChevronLeftIcon class="size-4" />
        <span class="max-sm:hidden">Previous</span>
      </Button>
      <div class="flex items-center gap-3 text-center max-sm:order-first max-sm:w-full">
        <span class="h-px w-8 bg-gradient-to-r from-transparent to-sky-400/50 max-sm:hidden" aria-hidden="true"></span>
        <div>
          <span class="block font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground uppercase">Showing</span>
          <time class="font-heading text-lg font-semibold" datetime={currentDate}>
            {formatDisplayDate(currentDate)}
          </time>
        </div>
        <span class="h-px w-8 bg-gradient-to-l from-transparent to-sky-400/50 max-sm:hidden" aria-hidden="true"></span>
      </div>
      <Button variant="ghost" onclick={next} disabled={isToday} aria-label="Next day" class="max-sm:px-2.5">
        <span class="max-sm:hidden">Next</span>
        <ChevronRightIcon class="size-4" />
      </Button>
    </nav>
    <p class="mt-3 text-center text-xs text-muted-foreground">
      Tip: use <Kbd class="mx-0.5">←</Kbd> <Kbd class="mx-0.5">→</Kbd> arrow keys to browse days
    </p>
  {/if}
</section>
