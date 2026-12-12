<script>
  // Shared loading / error / empty states.
  let { kind, title = '', text = '', onRetry = null } = $props();
</script>

{#if kind === 'loading'}
  <div class="loader" role="status" aria-live="polite">
    <div class="spinner" aria-hidden="true"></div>
    <p class="loader-text">{text || 'Loading…'}</p>
  </div>
{:else if kind === 'skeletons'}
  <div class="skeleton-grid" aria-hidden="true">
    {#each Array(6) as _, i (i)}
      <div class="skeleton"></div>
    {/each}
  </div>
{:else if kind === 'error'}
  <div class="state-box error" role="alert">
    <div class="state-icon" aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    </div>
    <p class="state-title">{title || 'Something went wrong'}</p>
    <p class="state-text">{text}</p>
    {#if onRetry}
      <button type="button" class="btn btn-ghost" onclick={onRetry}>Try again</button>
    {/if}
  </div>
{:else if kind === 'empty'}
  <div class="state-box" role="status">
    <div class="state-icon" aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    </div>
    <p class="state-title">{title || 'Nothing found'}</p>
    <p class="state-text">{text}</p>
  </div>
{/if}
