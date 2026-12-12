<script>
  let { section, onNavigate, hasCustomKey } = $props();

  const links = [
    { id: 'apod', label: "Today's Image" },
    { id: 'gallery', label: 'Gallery' },
    { id: 'mars', label: 'Mars Rover' },
    { id: 'neo', label: 'Asteroids' }
  ];
</script>

<header class="header">
  <div class="header-inner">
    <a href="#/apod" class="logo" aria-label="NASA Explorer home" onclick={(e) => { e.preventDefault(); onNavigate('apod'); }}>
      <span class="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" opacity="0.55" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2" opacity="0.7" />
        </svg>
      </span>
      <span class="logo-text">NASA <span>Explorer</span></span>
    </a>

    <nav class="nav" aria-label="Main sections">
      {#each links as link (link.id)}
        <button
          type="button"
          class="nav-btn"
          class:active={section === link.id}
          aria-current={section === link.id ? 'page' : undefined}
          onclick={() => onNavigate(link.id)}
        >
          {link.label}
        </button>
      {/each}
    </nav>

    <span class="key-status" title={hasCustomKey ? 'Using your saved API key' : 'Using the NASA demo key'}>
      <span class="key-dot" class:demo={!hasCustomKey} aria-hidden="true"></span>
      {hasCustomKey ? 'KEY SAVED' : 'DEMO KEY'}
    </span>
  </div>
</header>
