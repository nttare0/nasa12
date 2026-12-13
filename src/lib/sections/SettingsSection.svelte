<script>
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';
  import { Card } from '$lib/components/ui/card/index.js';
  import { Separator } from '$lib/components/ui/separator/index.js';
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

  const usingBundled = $derived(!apiKey);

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
  <header class="section-head blueprint">
    <div>
      <p class="eyebrow">Configuration · NASA Open API</p>
      <h1 id="settings-heading" class="text-2xl font-semibold tracking-tight sm:text-3xl">
        Settings
      </h1>
      <p class="mt-1.5 max-w-xl text-sm text-muted-foreground">
        The app works out of the box with a built-in key — add your own free key here whenever
        you want.
      </p>
    </div>
    <p class="section-meta">Stored<br />locally</p>
  </header>

  <div class="mx-auto flex max-w-2xl flex-col gap-5">
    <!-- API key -->
    <Card class="gap-4 p-6">
      <div class="flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2.5 font-heading text-lg font-semibold">
          <KeyRoundIcon class="size-5 text-primary" />
          API Key
        </h2>
        {#if usingBundled}
          <Badge variant="outline" class="gap-1.5 font-mono text-[0.7rem] tracking-wider text-gold">
            <span class="size-1.5 rounded-full bg-gold" aria-hidden="true"></span>
            BUILT-IN KEY ACTIVE
          </Badge>
        {:else}
          <Badge variant="outline" class="gap-1.5 font-mono text-[0.7rem] tracking-wider text-win">
            <span class="size-1.5 rounded-full bg-win" aria-hidden="true"></span>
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
            placeholder="Paste your own key — leave empty to use the built-in key"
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
            <Badge variant="outline" class="border-win/40 bg-win/10 font-semibold text-win" role="status">
              Saved ✓
            </Badge>
          {/if}
          <span>Currently active: <code class="font-mono text-foreground">{usingBundled ? 'built-in key' : 'your saved key'}</code></span>
        </div>
      </div>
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
          <span><strong class="font-semibold text-foreground">Built-in key</strong> (default) — works out of the box, up to 1,000 requests/hour.</span>
        </li>
        <li class="flex gap-3">
          <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
          <span><strong class="font-semibold text-foreground">Your own free key</strong> — same limits, but only you use it. Saved in this browser only.</span>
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
  </div>
</section>
