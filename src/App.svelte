<script>
  import { onMount } from 'svelte';
  import Starfield from './lib/components/Starfield.svelte';
  import Header from './lib/components/Header.svelte';
  import Footer from './lib/components/Footer.svelte';
  import ApodSection from './lib/sections/ApodSection.svelte';
  import GallerySection from './lib/sections/GallerySection.svelte';
  import MarsSection from './lib/sections/MarsSection.svelte';
  import NeoSection from './lib/sections/NeoSection.svelte';
  import SettingsSection from './lib/sections/SettingsSection.svelte';
  import { getSavedApiKey, saveApiKey } from './lib/api.js';

  const SECTIONS = ['apod', 'gallery', 'mars', 'neo', 'settings'];

  let section = $state('apod');
  let apodDate = $state(null);
  let apiKey = $state(getSavedApiKey());
  let hasCustomKey = $derived(Boolean(apiKey));

  function parseHash() {
    const hash = window.location.hash.replace(/^#\/?/, '');
    const [name, query] = hash.split('?');
    if (SECTIONS.includes(name)) {
      section = name;
      if (name === 'apod') {
        const params = new URLSearchParams(query || '');
        const date = params.get('date');
        if (date) apodDate = date;
      }
    } else {
      section = 'apod';
    }
  }

  function navigate(name, date = null) {
    if (name === 'apod' && date) {
      apodDate = date;
      window.location.hash = `/apod?date=${date}`;
    } else {
      window.location.hash = `/${name}`;
    }
    // If the hash didn't change (same section), still scroll to top.
    if (window.location.hash === `#/${name}` && section === name) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleSaveKey(key) {
    apiKey = key;
    saveApiKey(key);
  }

  function onKey(e) {
    if (e.target.matches('input, select, textarea')) return;
    if (e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      navigate('gallery');
    }
  }

  onMount(() => {
    parseHash();
    window.addEventListener('hashchange', parseHash);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', parseHash);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<div class="space-bg" aria-hidden="true"></div>
<Starfield />

<a href="#main" class="skip-link">Skip to main content</a>

<Header {section} onNavigate={navigate} {hasCustomKey} />

<div class="app-shell">
  <main id="main" class="main">
    {#if section === 'apod'}
      <ApodSection initialDate={apodDate} onDateChange={(d) => (apodDate = d)} onOpenSettings={() => navigate('settings')} />
    {:else if section === 'gallery'}
      <GallerySection onOpenDate={(d) => navigate('apod', d)} onOpenSettings={() => navigate('settings')} />
    {:else if section === 'mars'}
      <MarsSection onOpenSettings={() => navigate('settings')} />
    {:else if section === 'neo'}
      <NeoSection onOpenSettings={() => navigate('settings')} />
    {:else if section === 'settings'}
      <SettingsSection {apiKey} onSave={handleSaveKey} />
    {/if}
  </main>

  <Footer />
</div>
