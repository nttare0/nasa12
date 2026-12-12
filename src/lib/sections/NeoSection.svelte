<script>
  import { fetchNeoFeed } from '../api.js';
  import { todayStr, addDays, formatDisplayDate, formatDistance, formatSpeed, formatDiameter } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import { Progress } from '$lib/components/ui/progress/index.js';
  import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';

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
  <header class="mb-7 max-w-2xl">
    <p class="eyebrow">Planetary Defense · Asteroid Watch</p>
    <h1 id="neo-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
      Near Earth Objects
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground sm:text-lg">
      Track asteroids and comets that pass close to Earth's orbit.
    </p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="flex flex-col gap-2">
      <Label for="neoStart" class="text-xs tracking-widest text-muted-foreground uppercase">Start date</Label>
      <Input id="neoStart" type="date" bind:value={startDate} />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="neoEnd" class="text-xs tracking-widest text-muted-foreground uppercase">End date</Label>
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
      <p class="col-span-full text-xs text-muted-foreground">
        Showing the 20 largest objects in range, sorted by diameter.
      </p>
    {/if}
  </form>

  {#if status === 'loading'}
    <States kind="loading" text="Scanning the cosmos…" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States kind="empty" title="No objects found" text="No near-Earth objects found for this date range." />
  {:else if status === 'ready'}
    <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2" role="region" aria-label="Search results summary">
      <Card class="gap-2 py-6 text-center">
        <span class="font-heading text-4xl leading-none font-bold">{total}</span>
        <span class="text-xs tracking-widest text-muted-foreground uppercase">Objects found</span>
      </Card>
      <Card class="gap-3 py-6 text-center">
        <div class="flex flex-col items-center gap-1.5">
          <span class="font-heading text-4xl leading-none font-bold {hazardousCount > 0 ? 'text-destructive' : ''}">
            {hazardousCount}
          </span>
          <span class="text-xs tracking-widest text-muted-foreground uppercase">Potentially hazardous</span>
        </div>
        <div class="mx-auto w-full max-w-56">
          <Progress value={hazardPercent} aria-label="{hazardPercent}% of tracked objects are potentially hazardous" />
          <p class="mt-1.5 font-mono text-[0.68rem] text-muted-foreground">{hazardPercent}% of objects in range</p>
        </div>
      </Card>
    </div>

    <div class="flex flex-col gap-3">
      {#each objects as obj (obj.id)}
        {@const ca = obj.close_approach_data?.[0]}
        {@const d = obj.estimated_diameter?.kilometers}
        <Card
          class="flex-row items-center justify-between gap-4 py-4 max-sm:flex-col max-sm:items-start"
        >
          <div class="min-w-0">
            <h3 class="mb-2.5 font-heading text-lg font-semibold">{obj.name}</h3>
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
          {#if obj.is_potentially_hazardous_asteroid}
            <Badge variant="destructive" class="shrink-0 max-sm:mt-1">Potentially hazardous</Badge>
          {:else}
            <Badge
              variant="outline"
              class="shrink-0 border-[#4ade80]/40 bg-[#4ade80]/10 font-semibold text-[#4ade80] max-sm:mt-1"
            >
              Safe
            </Badge>
          {/if}
        </Card>
      {/each}
    </div>
  {:else}
    <States
      kind="empty"
      title="Ready to explore"
      text="Choose a date range and track the asteroids passing near Earth."
    />
  {/if}
</section>
