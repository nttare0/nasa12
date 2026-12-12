<script>
  import { onMount } from 'svelte';
  import { fetchApod } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, APOD_MIN_DATE } from '../utils.js';
  import States from '../components/States.svelte';

  let { initialDate = null, onDateChange = null } = $props();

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

<section class="section" aria-labelledby="apod-heading">
  <header class="section-header">
    <p class="eyebrow">Featured · Astronomy Picture of the Day</p>
    <h1 id="apod-heading" class="section-title">Today's Image</h1>
    <p class="section-desc">
      A different image or photograph of our fascinating universe is featured each day,
      along with a brief explanation written by a professional astronomer.
    </p>
  </header>

  {#if status === 'loading'}
    <States kind="loading" text="Fetching today's image from NASA…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={() => load(currentDate)} />
  {:else if apod}
    <article class="glass apod-hero">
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
          <time class="apod-date-chip" datetime={apod.date}>{formatDisplayDate(apod.date)}</time>
          {#if apod.copyright}
            <span class="apod-credit">Credit: {apod.copyright}</span>
          {/if}
        </div>
      </div>

      <div class="apod-body">
        <h2 class="apod-title">{apod.title || 'Untitled'}</h2>
        <p class="apod-text">{apod.explanation || 'No description available.'}</p>
        <div class="apod-actions">
          {#if apod.media_type === 'image'}
            <a class="btn btn-primary" href={apod.hdurl || apod.url} target="_blank" rel="noopener noreferrer">
              View full size
            </a>
          {/if}
          <a class="btn btn-ghost" href={apod.url} target="_blank" rel="noopener noreferrer">
            Visit NASA
          </a>
        </div>
      </div>
    </article>

    <nav class="glass apod-nav" aria-label="Browse previous and next images">
      <button type="button" class="nav-arrow" onclick={prev} disabled={isMin} aria-label="Previous day">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
        Previous
      </button>
      <div class="center">
        <span class="label">Showing</span>
        <time class="value" datetime={currentDate}>{formatDisplayDate(currentDate)}</time>
      </div>
      <button type="button" class="nav-arrow" onclick={next} disabled={isToday} aria-label="Next day">
        Next
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
      </button>
    </nav>
    <p class="kbd-hint">Tip: use <kbd>←</kbd> <kbd>→</kbd> arrow keys to browse days</p>
  {/if}
</section>
