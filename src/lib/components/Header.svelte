<script>
  import { Button } from '$lib/components/ui/button/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
  } from '$lib/components/ui/tooltip/index.js';

  let { section, onNavigate, hasCustomKey } = $props();

  const links = [
    { id: 'apod', label: "Today's Image" },
    { id: 'gallery', label: 'Gallery' },
    { id: 'mars', label: 'Mars Rover' },
    { id: 'neo', label: 'Asteroids' }
  ];
</script>

<header class="sticky top-0 z-100 h-[68px] border-b border-border bg-background/70 backdrop-blur-xl">
  <div class="mx-auto flex h-full max-w-[1180px] items-center gap-5 px-6 max-sm:px-4">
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
        class="grid size-[38px] place-items-center rounded-xl border border-border bg-gradient-to-br from-cyan-glow/20 to-violet-glow/20 text-primary"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="size-[22px]">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" opacity="0.55" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2" opacity="0.7" />
        </svg>
      </span>
      <span class="font-heading text-lg font-bold tracking-tight max-sm:text-base">
        NASA <span class="text-primary">Explorer</span>
      </span>
    </a>

    <nav class="ml-auto flex items-center gap-1" aria-label="Main sections">
      {#each links as link (link.id)}
        <Button
          variant={section === link.id ? 'default' : 'ghost'}
          size="sm"
          class="rounded-full max-sm:px-3 max-sm:text-xs"
          aria-current={section === link.id ? 'page' : undefined}
          onclick={() => onNavigate(link.id)}
        >
          {link.label}
        </Button>
      {/each}
    </nav>

    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          class="hidden md:inline-flex"
          aria-label={hasCustomKey ? 'Using your saved NASA API key' : 'Using the NASA demo key'}
        >
          <Badge
            variant="outline"
            class="gap-2 font-mono text-[0.7rem] tracking-wider text-muted-foreground"
          >
            <span
              class="size-2 rounded-full {hasCustomKey ? 'bg-[#4ade80] shadow-[0_0_8px_#4ade80]' : 'bg-[#fb923c] shadow-[0_0_8px_#fb923c]'}"
              aria-hidden="true"
            ></span>
            {hasCustomKey ? 'KEY SAVED' : 'DEMO KEY'}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          {hasCustomKey ? 'Using your saved API key' : 'Using the free NASA demo key'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
</header>
