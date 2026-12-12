<script>
  import { fetchMarsPhotos } from '../api.js';
  import { todayStr, formatDisplayDate } from '../utils.js';
  import States from '../components/States.svelte';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { NativeSelect, NativeSelectOption } from '$lib/components/ui/native-select/index.js';
  import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';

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

<section class="section" aria-labelledby="mars-heading">
  <header class="mb-7 max-w-2xl">
    <p class="eyebrow">Surface Mission · The Red Planet</p>
    <h1 id="mars-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
      Mars Rover Photos
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground sm:text-lg">
      Explore the Red Planet through the eyes of NASA's surface rovers.
    </p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="flex flex-col gap-2">
      <Label for="rover" class="text-xs tracking-widest text-muted-foreground uppercase">Rover</Label>
      <NativeSelect id="rover" bind:value={rover}>
        {#each ROVERS as r (r.value)}
          <NativeSelectOption value={r.value}>{r.label}</NativeSelectOption>
        {/each}
      </NativeSelect>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="camera" class="text-xs tracking-widest text-muted-foreground uppercase">Camera</Label>
      <NativeSelect id="camera" bind:value={camera}>
        {#each CAMERAS as c (c.value)}
          <NativeSelectOption value={c.value}>{c.label}</NativeSelectOption>
        {/each}
      </NativeSelect>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="earthDate" class="text-xs tracking-widest text-muted-foreground uppercase">Earth date</Label>
      <Input id="earthDate" type="date" max={todayStr()} bind:value={earthDate} />
    </div>
    <Button type="submit" disabled={status === 'loading'}>
      {status === 'loading' ? 'Sending signals…' : 'Fetch photos'}
    </Button>
    <p class="col-span-full text-xs text-muted-foreground">
      Rover missions have specific operational periods — if a date returns nothing, try another day.
    </p>
  </form>

  {#if status === 'loading'}
    <States kind="skeletons" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States
      kind="empty"
      title="No photos found"
      text="No photos found for this date. Try selecting a different date — rover missions have specific operational periods."
    />
  {:else if status === 'ready'}
    <div class="grid-cards">
      {#each photos as photo (photo.id)}
        <Card class="gap-0 overflow-hidden p-0">
          <img
            class="aspect-16/10 w-full bg-black object-cover"
            src={photo.img_src}
            alt={`Mars photo from ${photo.camera.name} camera`}
            loading="lazy"
          />
          <div class="flex flex-col gap-1.5 p-4">
            <p class="font-heading text-sm leading-snug font-semibold">
              {CAMERA_SHORT[photo.camera.name] || photo.camera.name}
            </p>
            <p class="font-mono text-xs text-muted-foreground">
              Sol {photo.sol} · {formatDisplayDate(photo.earth_date)}
            </p>
          </div>
        </Card>
      {/each}
    </div>
  {:else}
    <States
      kind="empty"
      title="Ready to explore"
      text="Choose a rover, camera and date, then fetch photos from the surface of Mars."
    />
  {/if}
</section>
