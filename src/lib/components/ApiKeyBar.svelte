<script>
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

<div class="settings-bar">
  <label for="apiKey">NASA API Key</label>
  <input
    id="apiKey"
    class="api-key-input"
    type="text"
    placeholder="Enter your API key"
    autocomplete="off"
    spellcheck="false"
    bind:value={draft}
    onkeydown={(e) => e.key === 'Enter' && handleSave()}
  />
  <button type="button" class="btn btn-primary btn-sm" onclick={handleSave}>Save</button>
  {#if saved}
    <span class="saved-note" role="status">Saved ✓</span>
  {/if}
  <span class="api-key-help">
    Stored only in your browser ·
    <a href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer">Get a free key</a>
  </span>
</div>
