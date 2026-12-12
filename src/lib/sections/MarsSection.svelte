<script>
  import { fetchMarsPhotos } from '../api.js';
  import { todayStr, formatDisplayDate } from '../utils.js';
  import States from '../components/States.svelte';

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
  <header class="section-header">
    <p class="eyebrow">Surface Mission · The Red Planet</p>
    <h1 id="mars-heading" class="section-title">Mars Rover Photos</h1>
    <p class="section-desc">Explore the Red Planet through the eyes of NASA's surface rovers.</p>
  </header>

  <form class="glass filters" onsubmit={load}>
    <div class="field">
      <label for="rover">Rover</label>
      <select id="rover" bind:value={rover}>
        {#each ROVERS as r (r.value)}
          <option value={r.value}>{r.label}</option>
        {/each}
      </select>
    </div>
    <div class="field">
      <label for="camera">Camera</label>
      <select id="camera" bind:value={camera}>
        {#each CAMERAS as c (c.value)}
          <option value={c.value}>{c.label}</option>
        {/each}
      </select>
    </div>
    <div class="field">
      <label for="earthDate">Earth date</label>
      <input id="earthDate" type="date" max={todayStr()} bind:value={earthDate} />
    </div>
    <button type="submit" class="btn btn-primary" disabled={status === 'loading'}>
      {status === 'loading' ? 'Sending signals…' : 'Fetch photos'}
    </button>
    <p class="filter-note">Rover missions have specific operational periods — if a date returns nothing, try another day.</p>
  </form>

  {#if status === 'loading'}
    <States kind="skeletons" />
  {:else if status === 'error'}
    <States kind="error" text={errorMsg} onRetry={load} />
  {:else if status === 'empty'}
    <States kind="empty" title="No photos found" text="No photos found for this date. Try selecting a different date — rover missions have specific operational periods." />
  {:else if status === 'ready'}
    <div class="grid">
      {#each photos as photo (photo.id)}
        <article class="card">
          <img src={photo.img_src} alt={`Mars photo from ${photo.camera.name} camera`} loading="lazy" />
          <div class="card-body">
            <p class="card-title">{CAMERA_SHORT[photo.camera.name] || photo.camera.name}</p>
            <p class="card-meta">Sol {photo.sol} · {formatDisplayDate(photo.earth_date)}</p>
          </div>
        </article>
      {/each}
    </div>
  {:else}
    <States kind="empty" title="Ready to explore" text="Choose a rover, camera and date, then fetch photos from the surface of Mars." />
  {/if}
</section>
