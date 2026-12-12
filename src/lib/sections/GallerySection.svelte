<script>
  import { fetchApodRange } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, daysBetween, APOD_MIN_DATE } from '../utils.js';
  import States from '../components/States.svelte';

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
</script>

<section class="section" aria-labelledby="gallery-heading">
  <header class="section-header">
    <p class="eyebrow">Archive · Since 1995</p>
    <h1 id="gallery-heading" class="section-title">Past Images Gallery</h1>
    <p class="section-desc">Browse previous Astronomy Pictures of the Day from NASA's archive. Pick a range of up to 30 days.</p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="field">
      <label for="galleryStart">Start date</label>
      <input id="galleryStart" type="date" min={APOD_MIN_DATE} max={todayStr()} bind:value={startDate} />
    </div>
    <div class="field">
      <label for="galleryEnd">End date</label>
      <input id="galleryEnd" type="date" min={APOD_MIN_DATE} max={todayStr()} bind:value={endDate} />
    </div>
    <button type="submit" class="btn btn-primary" disabled={status === 'loading'}>
      {status === 'loading' ? 'Loading…' : 'Load gallery'}
    </button>
    {#if formError}
      <p class="filter-note error" role="alert">{formError}</p>
    {:else}
      <p class="filter-note">Tip: click any image to open it as the featured picture.</p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="skeletons" />
    <p class="loader-text" style="margin-top:16px" role="status">Fetching images from NASA…</p>
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States kind="empty" title="No images found" text="No images found for this date range. Try selecting different dates — the archive starts from June 16, 1995." />
  {:else if status === 'ready'}
    <div class="grid">
      {#each images as img (img.date)}
        <button
          type="button"
          class="card clickable"
          aria-label={`View ${img.title} from ${formatDisplayDate(img.date)}`}
          onclick={() => onOpenDate?.(img.date)}
        >
          <img src={img.url} alt={img.title} loading="lazy" />
          <span class="card-body">
            <span class="card-title">{img.title}</span>
            <span class="card-meta">{formatDisplayDate(img.date)}</span>
          </span>
        </button>
      {/each}
    </div>
  {:else}
    <States kind="empty" title="Ready to explore" text="Choose a date range above and load the gallery to browse the archive." />
  {/if}
</section>
