<script>
  import { fetchNeoFeed } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, formatDistance, formatSpeed, formatDiameter } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import { Progress } from '$lib/components/ui/progress/index.js';
  import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';

  let { onOpenSettings = null } = $props();

  let startDate = $state(todayStr());
  let endDate = $state(addDays(todayStr(), 7));
  let status = $state('idle'); // idle | loading | ready | empty | error
  let errorMsg = $state('');
  let formError = $state('');
  let total = $state(0);
  let hazardousCount = $state(0);
  let objects = $state([]);

  const hazardPercent = $derived(total > 0 ? Math.round((hazardousCount / total) * 100) : 0);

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
  <header class="section-head blueprint">
    <div>
      <p class="eyebrow">Planetary defense · Asteroid watch</p>
      <h1 id="neo-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
        Near Earth Objects
      </h1>
      <p class="mt-1.5 max-w-xl text-sm text-muted-foreground">
        Track asteroids and comets that pass close to Earth's orbit.
      </p>
    </div>
    <p class="section-meta">Feed window<br />up to 7 days</p>
  </header>

  <form class="filters" onsubmit={load}>
    <div class="flex flex-col gap-2">
      <Label for="neoStart" class="font-mono text-[0.625rem] tracking-[0.14em] text-muted-2 uppercase">Start date</Label>
      <Input id="neoStart" type="date" bind:value={startDate} />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="neoEnd" class="font-mono text-[0.625rem] tracking-[0.14em] text-muted-2 uppercase">End date</Label>
      <Input id="neoEnd" type="date" bind:value={endDate} />
    </div>
    <Button type="submit" disabled={status === 'loading'}>
      {status === 'loading' ? 'Scanning…' : 'Track objects'}
    </Button>
    {#if formError}
      <Alert variant="destructive" class="col-span-full py-2.5" role="alert">
        <AlertDescription class="text-xs">{formError}</AlertDescription>
      </Alert>
    {:else}
      <p class="col-span-full text-xs text-muted-2">
        Showing the 20 largest objects in range, sorted by diameter.
      </p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="loading" text="Scanning the cosmos…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} actionLabel="Open Settings" onAction={onOpenSettings} />
  {:else if status === 'empty'}
    <States kind="empty" title="No objects found" text="No near-Earth objects found for this date range." />
  {:else if status === 'ready'}
    <!-- Stat tiles -->
    <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3" role="region" aria-label="Search results summary">
      <div class="rounded-lg border border-line bg-surface px-4 py-3.5">
        <p class="text-[0.625rem] font-medium tracking-wide text-muted-2 uppercase">Objects found</p>
        <p class="mt-1 text-2xl font-semibold tabular">{total}</p>
      </div>
      <div class="rounded-lg border border-line bg-surface px-4 py-3.5">
        <p class="text-[0.625rem] font-medium tracking-wide text-muted-2 uppercase">Potentially hazardous</p>
        <p class="mt-1 text-2xl font-semibold text-live tabular">{hazardousCount}</p>
      </div>
      <div class="rounded-lg border border-line bg-surface px-4 py-3.5">
        <div class="flex items-baseline justify-between gap-2">
          <p class="text-[0.625rem] font-medium tracking-wide text-muted-2 uppercase">Hazard ratio</p>
          <p class="text-sm font-semibold text-gold tabular">{hazardPercent}%</p>
        </div>
        <div class="mt-2">
          <Progress value={hazardPercent} aria-label="{hazardPercent}% of tracked objects are potentially hazardous" />
        </div>
      </div>
    </div>

    <!-- Feed -->
    <div class="overflow-hidden rounded-lg border border-line bg-surface">
      <div class="group-strip">
        <span class="pulse-dot animate-live-pulse" aria-hidden="true"></span>
        <h2 class="min-w-0 flex-1 truncate">
          Tracking window
          <span class="font-normal text-muted-2 tabular">
            {formatDisplayDate(startDate)} — {formatDisplayDate(endDate)}
          </span>
        </h2>
        <span class="shrink-0 font-mono text-[0.625rem] tracking-wide text-muted-2 uppercase tabular">
          {objects.length} shown
        </span>
      </div>

      <ul>
        {#each objects as obj (obj.id)}
          {@const ca = obj.close_approach_data?.[0]}
          {@const d = obj.estimated_diameter?.kilometers}
          <li class="border-b border-line transition-colors last:border-0 hover:bg-surface-2">
            <div class="flex items-start gap-3 px-4 py-3.5 max-sm:flex-col">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="truncate font-mono text-[0.875rem] font-medium">{obj.name}</h3>
                  {#if obj.is_potentially_hazardous_asteroid}
                    <Badge variant="destructive" class="rounded-full px-1.5 py-0 text-[0.5625rem] font-bold tracking-wide uppercase">
                      Hazardous
                    </Badge>
                  {:else}
                    <Badge
                      variant="outline"
                      class="rounded-full border-win/40 bg-win/10 px-1.5 py-0 text-[0.5625rem] font-bold tracking-wide text-win uppercase"
                    >
                      Safe
                    </Badge>
                  {/if}
                </div>
                <div class="neo-facts mt-2.5">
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
            </div>
          </li>
        {/each}
      </ul>
    </div>
  {:else}
    <States
      kind="empty"
      title="Ready to explore"
      text="Choose a date range and track the asteroids passing near Earth."
    />
  {/if}
</section>
