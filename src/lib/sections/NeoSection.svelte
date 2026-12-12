<script>
  import { fetchNeoFeed } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, formatDistance, formatSpeed, formatDiameter } from '../utils.js';
  import States from '../components/States.svelte';

  let startDate = $state(todayStr());
  let endDate = $state(addDays(todayStr(), 7));
  let status = $state('idle'); // idle | loading | ready | empty | error
  let errorMsg = $state('');
  let formError = $state('');
  let total = $state(0);
  let hazardousCount = $state(0);
  let objects = $state([]);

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
    status = 'loading';
    errorMsg = '';
    try {
      const data = await fetchNeoFeed(startDate, endDate);
      total = data.total;
      hazardousCount = data.hazardousCount;
      objects = data.objects;
      status = objects.length ? 'ready' : 'empty';
    } catch (err) {
      status = 'error';
      errorMsg = err.message || 'Unable to load near-Earth object data.';
    }
  }
</script>

<section class="section" aria-labelledby="neo-heading">
  <header class="section-header">
    <p class="eyebrow">Planetary Defense · Asteroid Watch</p>
    <h1 id="neo-heading" class="section-title">Near Earth Objects</h1>
    <p class="section-desc">Track asteroids and comets that pass close to Earth's orbit.</p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="field">
      <label for="neoStart">Start date</label>
      <input id="neoStart" type="date" bind:value={startDate} />
    </div>
    <div class="field">
      <label for="neoEnd">End date</label>
      <input id="neoEnd" type="date" bind:value={endDate} />
    </div>
    <button type="submit" class="btn btn-primary" disabled={status === 'loading'}>
      {status === 'loading' ? 'Scanning…' : 'Track objects'}
    </button>
    {#if formError}
      <p class="filter-note error" role="alert">{formError}</p>
    {:else}
      <p class="filter-note">Showing the 20 largest objects in range, sorted by diameter.</p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="loading" text="Scanning the cosmos…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States kind="empty" title="No objects found" text="No near-Earth objects found for this date range." />
  {:else if status === 'ready'}
    <div class="stats" role="region" aria-label="Search results summary">
      <div class="stat">
        <span class="stat-num">{total}</span>
        <span class="stat-label">Objects found</span>
      </div>
      <div class="stat">
        <span class="stat-num" class:warn={hazardousCount > 0}>{hazardousCount}</span>
        <span class="stat-label">Potentially hazardous</span>
      </div>
    </div>

    <div class="neo-list">
      {#each objects as obj (obj.id)}
        {@const ca = obj.close_approach_data?.[0]}
        {@const d = obj.estimated_diameter?.kilometers}
        <article class="neo-row">
          <div>
            <h3 class="neo-name">{obj.name}</h3>
            <div class="neo-facts">
              <div>
                <span class="fact-label">Diameter</span>
                <span class="fact-value">{d ? formatDiameter(d.estimated_diameter_min, d.estimated_diameter_max) : '—'}</span>
              </div>
              <div>
                <span class="fact-label">Miss distance</span>
                <span class="fact-value">{ca ? formatDistance(ca.miss_distance.kilometers) : '—'}</span>
              </div>
              <div>
                <span class="fact-label">Relative speed</span>
                <span class="fact-value">{ca ? formatSpeed(ca.relative_velocity.kilometers_per_second) : '—'}</span>
              </div>
              <div>
                <span class="fact-label">Approach date</span>
                <span class="fact-value">{ca ? formatDisplayDate(ca.close_approach_date) : '—'}</span>
              </div>
            </div>
          </div>
          <span class="badge" class:haz={obj.is_potentially_hazardous_asteroid} class:safe={!obj.is_potentially_hazardous_asteroid}>
            {obj.is_potentially_hazardous_asteroid ? 'Potentially hazardous' : 'Safe'}
          </span>
        </article>
      {/each}
    </div>
  {:else}
    <States kind="empty" title="Ready to explore" text="Choose a date range and track the asteroids passing near Earth." />
  {/if}
</section>
