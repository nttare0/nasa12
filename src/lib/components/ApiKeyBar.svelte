<script>
  import { Input } from '$lib/components/ui/input/index.js';
  import { Label } from '$lib/components/ui/label/index.js';
  import { Button } from '$lib/components/ui/button/index.js';
  import { Badge } from '$lib/components/ui/badge/index.js';

  let { apiKey, onSave } = $props();
  let draft = $state('');
  let saved = $state(false);

  // Keep the input in sync if the stored key changes elsewhere.
  $effect(() => {
    draft = apiKey;
  });

  function handleSave() {
    onSave(draft);
    saved = true;
    setTimeout(() => (saved = false), 2500);
  }
</script>

<div class="glass mt-6 flex flex-wrap items-center gap-3 p-3.5 max-sm:p-3">
  <Label for="apiKey" class="shrink-0 font-semibold text-surface-foreground max-sm:text-xs">
    NASA API Key
  </Label>
  <Input
    id="apiKey"
    type="text"
    placeholder="Enter your API key"
    autocomplete="off"
    spellcheck="false"
    class="min-w-[220px] flex-1 font-mono text-xs"
    bind:value={draft}
    onkeydown={(e) => e.key === 'Enter' && handleSave()}
  />
  <Button size="sm" onclick={handleSave}>Save</Button>
  {#if saved}
    <Badge
      variant="outline"
      class="border-[#4ade80]/40 bg-[#4ade80]/10 font-semibold text-[#4ade80]"
      role="status"
    >
      Saved ✓
    </Badge>
  {/if}
  <span class="hidden text-xs text-muted-foreground sm:inline">
    Stored only in your browser ·
    <a href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer">Get a free key</a>
  </span>
</div>
