<script>
  import { fetchMarsPhotos } from '../api.js';
  import { todayStr, formatDisplayDate } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { NativeSelect, NativeSelectOption } from '$lib/components/ui/native-select/index.js';

  const ROVERS = [
    { value: 'curiosity', label: 'Curiosity' },
    { value: 'opportunity', label: 'Opportunity' },
    { value: 'spirit', label: 'Spirit' }
  ];

  const CAMERAS = [
    { value: '', label: 'All cameras' },
    { value: 'FHAZ', label: 'Front Hazard Avoidance' },
    { value: 'RHAZ', label: 'Rear Hazard Avoidance' },
    { value: 'MAST', label: 'Mast Camera' },
    { value: 'CHEMCAM', label: 'ChemCam' },
    { value: 'MAHLI', label: 'MAHLI' },
    { value: 'MARDI', label: 'MARDI' },
    { value: 'NAVCAM', label: 'Navcam' },
    { value: 'PANCAM', label: 'Pancam' },
    { value: 'MINITES', label: 'Mini-TES' }
  ];

  const CAMERA_SHORT = {
    'Front Hazard Avoidance Camera': 'Front Hazard',
    'Rear Hazard Avoidance Camera': 'Rear Hazard',
    'Mast Camera': 'Mastcam',
    'Chemistry and Camera Complex': 'ChemCam',
    'Mars Hand Lens Imager': 'MAHLI',
    'Navigation Camera': 'Navcam',
    'Panoramic Camera': 'Pancam'
  };

  let rover = $state('curiosity');
  let camera = $state('');
  let earthDate = $state(todayStr());
  let status = $state('idle'); // idle | loading | ready | empty | error
  let errorMsg = $state('');
  let photos = $state([]);

  let { onOpenSettings = null } = $props();

  async function load(e) {
    e?.preventDefault();
    if (!earthDate) return;
    status = 'loading';
    errorMsg = '';
    try {
      const data = await fetchMarsPhotos({ rover, camera, earthDate });
      photos = data.slice(0, 12);
      status = photos.length ? 'ready' : 'empty';
    } catch (err) {
      status = 'error';
      errorMsg = err.message || 'Unable to load Mars photos.';
    }
  }
</script>

<section class="section theme-mars" aria-labelledby="mars-heading">
  <header class="mb-8 max-w-2xl">
    <p class="eyebrow">Surface Mission · The Red Planet</p>
    <h1 id="mars-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
      Mars Rover Photos
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground sm:text-lg">
      Explore the Red Planet through the eyes of NASA's surface rovers.
    </p>
  </header>

  <div class="lg:grid lg:grid-cols-[290px_1fr] lg:items-start lg:gap-6">
    <!-- Control console -->
    <form class="glass console-panel lg:sticky lg:top-[88px] lg:mb-0" onsubmit={load}>
      <p class="console-title">Mission Control</p>
      <p class="mb-4 text-xs text-muted-foreground">Configure the target and uplink to the rover.</p>

      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <Label for="rover" class="font-mono text-[0.65rem] tracking-[0.16em] text-muted-foreground uppercase">Rover</Label>
          <NativeSelect id="rover" bind:value={rover}>
            {#each ROVERS as r (r.value)}
              <NativeSelectOption value={r.value}>{r.label}</NativeSelectOption>
            {/each}
          </NativeSelect>
        </div>
        <div class="flex flex-col gap-2">
          <Label for="camera" class="font-mono text-[0.65rem] tracking-[0.16em] text-muted-foreground uppercase">Camera</Label>
          <NativeSelect id="camera" bind:value={camera}>
            {#each CAMERAS as c (c.value)}
              <NativeSelectOption value={c.value}>{c.label}</NativeSelectOption>
            {/each}
          </NativeSelect>
        </div>
        <div class="flex flex-col gap-2">
          <Label for="earthDate" class="font-mono text-[0.65rem] tracking-[0.16em] text-muted-foreground uppercase">Earth date</Label>
          <Input id="earthDate" type="date" max={todayStr()} bind:value={earthDate} />
        </div>
        <Button type="submit" class="w-full" disabled={status === 'loading'}>
          {status === 'loading' ? 'Transmitting…' : 'Fetch photos'}
        </Button>
        <p class="text-[0.7rem] leading-relaxed text-muted-foreground">
          Rover missions have specific operational periods — if a date returns nothing, try another day.
        </p>
      </div>
    </form>

    <!-- Results -->
    <div>
      {#if status === 'loading'}
        <States kind="skeletons" />
      {:else if status === 'error'}
        <States kind="error" text={errorMsg} onRetry={load} actionLabel="Open Settings" onAction={onOpenSettings} />
      {:else if status === 'empty'}
        <States
          kind="empty"
          title="No photos found"
          text="No photos found for this date. Try selecting a different date — rover missions have specific operational periods."
        />
      {:else if status === 'ready'}
        <div class="mb-4 flex items-center gap-3">
          <span class="font-mono text-[0.65rem] tracking-[0.16em] text-muted-foreground uppercase">
            Surface imagery · {photos.length} frames
          </span>
          <span class="h-px flex-1 bg-gradient-to-r from-orange-400/40 to-transparent" aria-hidden="true"></span>
        </div>
        <div class="grid-cards">
          {#each photos as photo (photo.id)}
            <Card class="group gap-0 overflow-hidden p-0 transition-all duration-200 hover:-translate-y-1 hover:border-orange-400/40">
              <div class="relative overflow-hidden">
                <img
                  class="aspect-4/3 w-full bg-black object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  src={photo.img_src}
                  alt={`Mars photo from ${photo.camera.name} camera`}
                  loading="lazy"
                />
                <span
                  class="absolute top-3 left-3 rounded-full border border-orange-400/40 bg-black/60 px-2.5 py-0.5 font-mono text-[0.65rem] font-medium tracking-wider text-orange-300 backdrop-blur-sm"
                >
                  SOL {photo.sol}
                </span>
              </div>
              <div class="flex flex-col gap-1.5 p-4">
                <p class="font-heading text-sm leading-snug font-semibold">
                  {CAMERA_SHORT[photo.camera.name] || photo.camera.name}
                </p>
                <p class="font-mono text-xs text-muted-foreground">
                  {formatDisplayDate(photo.earth_date)}
                </p>
              </div>
            </Card>
          {/each}
        </div>
      {:else}
        <States
          kind="empty"
          title="Ready to explore"
          text="Choose a rover, camera and date on the left, then uplink to fetch photos from the surface of Mars."
        />
      {/if}
    </div>
  </div>
</section>
