<script>
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { Separator } from '$lib/components/ui/separator/index.js';
  import { getApiKey } from '../api.js';
  import KeyRoundIcon from '@lucide/svelte/icons/key-round';
  import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
  import TrashIcon from '@lucide/svelte/icons/trash-2';
  import ShieldCheckIcon from '@lucide/svelte/icons/shield-check';

  let { apiKey, onSave } = $props();

  let draft = $state('');
  let saved = $state(false);

  $effect(() => {
    draft = apiKey;
  });

  const usingDemo = $derived(apiKey ? false : getApiKey() === 'DEMO_KEY');

  function handleSave() {
    onSave(draft);
    saved = true;
    setTimeout(() => (saved = false), 2500);
  }

  function handleClear() {
    draft = '';
    onSave('');
  }
</script>

<section class="section" aria-labelledby="settings-heading">
  <header class="section-header-center mx-auto mb-8 max-w-2xl">
    <p class="eyebrow">Configuration · NASA Open API</p>
    <h1 id="settings-heading" class="mb-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
      Settings
    </h1>
    <p class="text-base leading-relaxed text-muted-foreground">
      The app works immediately with NASA's free demo key — add your own free key here whenever
      you want higher rate limits.
    </p>
  </header>

  <div class="mx-auto flex max-w-2xl flex-col gap-5">
    <!-- API key -->
    <Card class="gap-4 p-6">
      <div class="flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2.5 font-heading text-lg font-semibold">
          <KeyRoundIcon class="size-5 text-primary" />
          API Key
        </h2>
        {#if usingDemo}
          <Badge variant="outline" class="gap-1.5 font-mono text-[0.7rem] tracking-wider text-amber-300">
            <span class="size-1.5 rounded-full bg-amber-400" aria-hidden="true"></span>
            DEMO_KEY ACTIVE
          </Badge>
        {:else}
          <Badge variant="outline" class="gap-1.5 font-mono text-[0.7rem] tracking-wider text-emerald-300">
            <span class="size-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
            CUSTOM KEY SAVED
          </Badge>
        {/if}
      </div>

      <Separator />

      <div class="flex flex-col gap-2">
        <Label for="apiKey" class="text-xs tracking-widest text-muted-foreground uppercase">
          NASA API key
        </Label>
        <div class="flex flex-wrap gap-2.5">
          <Input
            id="apiKey"
            type="text"
            placeholder="Paste your key — leave empty to use the free demo key"
            autocomplete="off"
            spellcheck="false"
            class="min-w-[240px] flex-1 font-mono text-xs"
            bind:value={draft}
            onkeydown={(e) => e.key === 'Enter' && handleSave()}
          />
          <Button onclick={handleSave}>Save key</Button>
          {#if apiKey}
            <Button variant="outline" onclick={handleClear}>
              <TrashIcon class="size-4" />
              Clear
            </Button>
          {/if}
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {#if saved}
            <Badge variant="outline" class="border-emerald-400/40 bg-emerald-400/10 font-semibold text-emerald-400" role="status">
              Saved ✓
            </Badge>
          {/if}
          <span>Currently active: <code class="font-mono text-foreground">{usingDemo ? 'DEMO_KEY' : 'your saved key'}</code></span>
        </div>
      </div>

      <p class="text-xs leading-relaxed text-muted-foreground">
        Don't have a key?
        <a href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">
          Get a free one from NASA
        </a>
        — it's instant, no approval needed. The key is stored only in this browser (localStorage),
        never on a server.
      </p>
    </Card>

    <!-- Free tier info -->
    <Card class="gap-4 p-6">
      <h2 class="flex items-center gap-2.5 font-heading text-lg font-semibold">
        <ShieldCheckIcon class="size-5 text-primary" />
        Free tier limits
      </h2>
      <Separator />
      <ul class="flex flex-col gap-2.5 text-sm text-muted-foreground">
        <li class="flex gap-3">
          <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
          <span><strong class="font-semibold text-foreground">DEMO_KEY</strong> (default) — about 30 requests/hour per IP. Great for trying things out.</span>
        </li>
        <li class="flex gap-3">
          <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
          <span><strong class="font-semibold text-foreground">Free personal key</strong> — up to 1,000 requests/hour. Recommended for regular use.</span>
        </li>
        <li class="flex gap-3">
          <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
          <span>All endpoints used here (APOD, Mars Rover Photos, NeoW) are free and open — no payment details required, ever.</span>
        </li>
      </ul>
      <Button variant="outline" href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer" class="w-fit">
        Get a free API key
        <ExternalLinkIcon class="size-4" />
      </Button>
    </Card>

    <!-- About -->
    <Card class="gap-3 p-6">
      <h2 class="font-heading text-lg font-semibold">About this app</h2>
      <p class="text-sm leading-relaxed text-muted-foreground">
        NASA Explorer is a static, open client for the
        <a href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">NASA Open API</a>:
        Astronomy Picture of the Day, the APOD archive, Mars rover photography, and near-Earth
        objects. Everything runs in your browser — there is no backend.
      </p>
      <p class="text-xs text-muted-foreground">
        Data courtesy of NASA. Images remain subject to NASA's media usage guidelines.
      </p>
    </Card>
  </div>
</section>
