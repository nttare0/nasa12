<script>
  import { Button } from '$lib/components/ui/button/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
  } from '$lib/components/ui/tooltip/index.js';
  import ImageIcon from '@lucide/svelte/icons/image';
  import LayoutGridIcon from '@lucide/svelte/icons/layout-grid';
  import RocketIcon from '@lucide/svelte/icons/rocket';
  import OrbitIcon from '@lucide/svelte/icons/orbit';
  import SettingsIcon from '@lucide/svelte/icons/settings';

  let { section, onNavigate, hasCustomKey } = $props();

  const links = [
    { id: 'apod', label: "Today's Image", icon: ImageIcon },
    { id: 'gallery', label: 'Gallery', icon: LayoutGridIcon },
    { id: 'mars', label: 'Mars Rover', icon: RocketIcon },
    { id: 'neo', label: 'Asteroids', icon: OrbitIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];
</script>

<header class="sticky top-0 z-100 h-[68px] border-b border-border bg-background/80 backdrop-blur-xl">
  <div class="mx-auto flex h-full max-w-[1180px] items-center gap-4 px-6 max-sm:px-4">
    <a
      href="#/apod"
      class="flex shrink-0 items-center gap-3 text-foreground no-underline hover:no-underline"
      aria-label="NASA Explorer home"
      onclick={(e) => {
        e.preventDefault();
        onNavigate('apod');
      }}
    >
      <span
        class="grid size-[38px] place-items-center rounded-xl border border-border bg-gradient-to-br from-sky-400/20 to-violet-400/15 text-sky-300"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="size-[22px]">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" opacity="0.55" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2" opacity="0.7" />
        </svg>
      </span>
      <span class="font-heading text-lg font-bold tracking-tight max-sm:hidden">
        NASA <span class="text-sky-300">Explorer</span>
      </span>
    </a>

    <nav class="ml-auto flex items-center gap-1" aria-label="Main sections">
      {#each links as link (link.id)}
        <Button
          variant={section === link.id ? 'default' : 'ghost'}
          size="sm"
          class="gap-2 rounded-full max-sm:px-2.5"
          aria-current={section === link.id ? 'page' : undefined}
          onclick={() => onNavigate(link.id)}
        >
          <link.icon class="size-4" />
          <span class="hidden md:inline">{link.label}</span>
          <span class="sr-only md:hidden">{link.label}</span>
        </Button>
      {/each}
    </nav>

    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          class="hidden shrink-0 md:inline-flex"
          aria-label={hasCustomKey ? 'Using your saved NASA API key — open Settings' : 'Using the free DEMO_KEY — open Settings to add your own key'}
          onclick={() => onNavigate('settings')}
        >
          <Badge
            variant="outline"
            class="gap-2 font-mono text-[0.7rem] tracking-wider text-muted-foreground"
          >
            <span
              class="size-2 rounded-full {hasCustomKey ? 'bg-emerald-400 shadow-[0_0_8px_#4ade80]' : 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'}"
              aria-hidden="true"
            ></span>
            {hasCustomKey ? 'KEY SAVED' : 'DEMO KEY'}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          {hasCustomKey ? 'Using your saved API key — click to manage' : 'Free DEMO_KEY active — click to add your own key'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
</header>
