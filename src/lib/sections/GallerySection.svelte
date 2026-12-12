<script>
  import { fetchApodRange } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, daysBetween, APOD_MIN_DATE } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';

  let { onOpenDate = null } = $props();

  let startDate = $state(addDays(todayStr(), -6));
  let endDate = $state(todayStr());
  let status = $state('idle'); // idle | loading | ready | empty | error
  let errorMsg = $state('');
  let formError = $state('');
  let images = $state([]);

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
  <header class="mb-7 max-w-2xl">
    <p class="eyebrow">Archive · Since 1995</p>
    <h1 id="gallery-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
      Past Images Gallery
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground sm:text-lg">
      Browse previous Astronomy Pictures of the Day from NASA's archive. Pick a range of up to 30 days.
    </p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="flex flex-col gap-2">
      <Label for="galleryStart" class="text-xs tracking-widest text-muted-foreground uppercase">
        Start date
      </Label>
      <Input
        id="galleryStart"
        type="date"
        min={APOD_MIN_DATE}
        max={todayStr()}
        bind:value={startDate}
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="galleryEnd" class="text-xs tracking-widest text-muted-foreground uppercase">
        End date
      </Label>
      <Input
        id="galleryEnd"
        type="date"
        min={APOD_MIN_DATE}
        max={todayStr()}
        bind:value={endDate}
      />
    </div>
    <Button type="submit" disabled={status === 'loading'}>
      {status === 'loading' ? 'Loading…' : 'Load gallery'}
    </Button>
    {#if formError}
      <Alert variant="destructive" class="col-span-full py-2.5" role="alert">
        <AlertDescription class="text-xs">{formError}</AlertDescription>
      </Alert>
    {:else}
      <p class="col-span-full text-xs text-muted-foreground">
        Tip: click any image to open it as the featured picture.
      </p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="skeletons" />
    <p class="mt-4 text-center text-sm text-muted-foreground" role="status">Fetching images from NASA…</p>
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States
      kind="empty"
      title="No images found"
      text="No images found for this date range. Try selecting different dates — the archive starts from June 16, 1995."
    />
  {:else if status === 'ready'}
    <div class="grid-cards">
      {#each images as img (img.date)}
        <Card
          role="button"
          tabindex="0"
          aria-label={`View ${img.title} from ${formatDisplayDate(img.date)}`}
          class="cursor-pointer gap-0 overflow-hidden p-0 transition-all duration-200 hover:-translate-y-1 hover:border-border/40 hover:shadow-[0_16px_40px_rgba(0,0,0,0.4)] focus-visible:ring-2 focus-visible:ring-ring"
          onclick={() => openCard(img)}
          onkeydown={(e) => onCardKey(e, img)}
        >
          <img
            class="aspect-16/10 w-full bg-black object-cover"
            src={img.url}
            alt={img.title}
            loading="lazy"
          />
          <div class="flex flex-col gap-1.5 p-4">
            <p class="line-clamp-2 font-heading text-sm leading-snug font-semibold">{img.title}</p>
            <p class="mt-auto pt-2 font-mono text-xs text-muted-foreground">
              {formatDisplayDate(img.date)}
            </p>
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
