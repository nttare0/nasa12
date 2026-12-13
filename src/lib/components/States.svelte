<script>
  // Shared loading / error / empty states built on shadcn-svelte primitives.
  import { Spinner } from '$lib/components/ui/spinner/index.js';
  import { Skeleton } from '$lib/components/ui/skeleton/index.js';
  import { Alert, AlertDescription, AlertTitle } from '$lib/components/ui/alert/index.js';
  import { Button } from '$lib/components/ui/button/index.js';
  import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
  import SearchIcon from '@lucide/svelte/icons/search';

  let { kind, title = '', text = '', onRetry = null, actionLabel = null, onAction = null } = $props();
</script>

{#if kind === 'loading'}
  <div class="panel blueprint flex flex-col items-center gap-4 px-6 py-14 text-center" role="status" aria-live="polite">
    <Spinner class="size-9 text-primary" />
    <p class="text-sm text-muted-foreground">{text || 'Loading…'}</p>
  </div>
{:else if kind === 'skeletons'}
  <div class="grid-cards" aria-hidden="true">
    {#each Array(6) as _, i (i)}
      <Skeleton class="aspect-16/10 rounded-xl" />
    {/each}
  </div>
{:else if kind === 'error'}
  <Alert variant="destructive" class="py-4">
    <CircleAlertIcon />
    <AlertTitle class="font-heading text-base">{title || 'Something went wrong'}</AlertTitle>
    <AlertDescription class="text-sm">{text}</AlertDescription>
    <div class="col-start-2 mt-3 flex flex-wrap gap-2">
      {#if onRetry}
        <Button variant="outline" size="sm" onclick={onRetry}>Try again</Button>
      {/if}
      {#if onAction && actionLabel}
        <Button size="sm" onclick={onAction}>{actionLabel}</Button>
      {/if}
    </div>
  </Alert>
{:else if kind === 'empty'}
  <div class="panel blueprint flex flex-col items-center gap-3 px-6 py-12 text-center" role="status">
    <span class="text-muted-foreground/70" aria-hidden="true">
      <SearchIcon class="size-10" stroke-width="1.5" />
    </span>
    <p class="font-heading text-lg font-semibold">{title || 'Nothing found'}</p>
    <p class="max-w-md text-sm text-muted-foreground">{text}</p>
  </div>
{/if}
