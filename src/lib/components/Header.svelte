<script>
  import { cn } from '$lib/utils.js';
  import ImageIcon from '@lucide/svelte/icons/image';
  import LayoutGridIcon from '@lucide/svelte/icons/layout-grid';
  import RocketIcon from '@lucide/svelte/icons/rocket';
  import OrbitIcon from '@lucide/svelte/icons/orbit';
  import SettingsIcon from '@lucide/svelte/icons/settings';
  import SunIcon from '@lucide/svelte/icons/sun';
  import MoonIcon from '@lucide/svelte/icons/moon';

  let { section, onNavigate } = $props();

  // The theme is applied pre-paint by an inline script in index.html.
  let theme = $state(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    const el = document.documentElement;
    el.setAttribute('data-theme', theme);
    el.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('nasa-theme', theme);
    } catch (e) {}
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#16181d' : '#f6f7f9');
  }

  const links = [
    { id: 'apod', label: "Today's Image", icon: ImageIcon },
    { id: 'gallery', label: 'Gallery', icon: LayoutGridIcon },
    { id: 'mars', label: 'Mars Rover', icon: RocketIcon },
    { id: 'neo', label: 'Asteroids', icon: OrbitIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  const tab = (id) =>
    cn(
      'flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-2 text-[0.8125rem] font-medium transition-colors',
      'border-transparent text-muted-foreground hover:border-line-strong hover:text-foreground',
      section === id && 'border-foreground text-foreground'
    );
</script>

<!--
  Two rows, the way LiveScore structures its header:
  row 1  brand
  row 2  the section switcher, scrollable on phones, active tab underlined
-->
<header
  class="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80"
>
  <div class="app-shell">
    <div class="flex h-14 items-center gap-2">
      <a
        href="#/apod"
        class="-ml-1 flex items-center gap-2.5 rounded-md pr-2 text-foreground no-underline hover:no-underline"
        aria-label="NASA Explorer home"
        onclick={(e) => {
          e.preventDefault();
          onNavigate('apod');
        }}
      >
        <span
          class="grid size-8 place-items-center rounded-md border border-line bg-surface-2 text-accent-foreground"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="size-5">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="4.5" opacity="0.55" />
            <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2" opacity="0.7" />
          </svg>
        </span>
        <span class="text-[0.9375rem] font-semibold tracking-tight">
          NASA <span class="text-accent-foreground">Explorer</span>
        </span>
      </a>
      <button
        type="button"
        class="ml-auto grid size-9 place-items-center rounded-md border border-line bg-surface-2 text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
        onclick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {#if theme === 'dark'}
          <SunIcon class="size-4" aria-hidden="true" />
        {:else}
          <MoonIcon class="size-4" aria-hidden="true" />
        {/if}
      </button>
    </div>
  </div>

  <div class="border-t border-line">
    <div class="app-shell">
      <nav aria-label="Sections" class="flex items-stretch gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {#each links as link (link.id)}
          <a
            href={`#/${link.id}`}
            class={tab(link.id)}
            aria-current={section === link.id ? 'page' : undefined}
            onclick={(e) => {
              e.preventDefault();
              onNavigate(link.id);
            }}
          >
            <link.icon class="size-4 opacity-75" aria-hidden="true" />
            {link.label}
          </a>
        {/each}
      </nav>
    </div>
  </div>
</header>
