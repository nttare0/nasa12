<script>
  import { cn } from '$lib/utils.js';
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

  const tab = (id) =>
    cn(
      'flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-2 text-[0.8125rem] font-medium transition-colors',
      'border-transparent text-muted-foreground hover:border-line-strong hover:text-foreground',
      section === id && 'border-foreground text-foreground'
    );
</script>

<!--
  Two rows, the way LiveScore structures its header:
  row 1  brand + key status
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
          class="grid size-8 place-items-center rounded-md border border-line bg-surface-2 text-accent"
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
          NASA <span class="text-accent">Explorer</span>
        </span>
      </a>

      <div class="ml-auto flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              class="hidden sm:inline-flex"
              aria-label={hasCustomKey
                ? 'Using your saved NASA API key — open Settings'
                : 'Using the free DEMO_KEY — open Settings to add your own key'}
              onclick={() => onNavigate('settings')}
            >
              <Badge
                variant="outline"
                class="gap-1.5 rounded-full border-line bg-surface-2 px-2.5 py-1 font-mono text-[0.625rem] font-medium tracking-wide text-muted-2"
              >
                <span
                  class="size-1.5 rounded-full {hasCustomKey ? 'bg-win' : 'bg-gold'}"
                  aria-hidden="true"
                ></span>
                {hasCustomKey ? 'KEY SAVED' : 'DEMO KEY'}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              {hasCustomKey
                ? 'Using your saved API key — click to manage'
                : 'Free DEMO_KEY active — click to add your own key'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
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
