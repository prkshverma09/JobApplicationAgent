<script lang="ts">
  function closeTab() {
    // This will close the current tab.
    // The background script will have opened this in a new tab.
    chrome.tabs.getCurrent(tab => {
        if (tab?.id) {
            chrome.tabs.remove(tab.id);
        }
    });
  }
</script>

<div class="step-container">
  <h2>Step 5: Setup Complete!</h2>
  <p>
    You're all set! The AutoApply Agent is ready to go.
  </p>
  <p>
    You can manage your settings and view your application history at any time from the
    extension's options page. To start the agent, navigate to a LinkedIn job search
    page and click the extension icon in your browser toolbar.
  </p>

  <div class="navigation">
    <button on:click={closeTab}>
      Finish & Close
    </button>
  </div>
</div>

<style>
  .navigation {
    margin-top: 2rem;
    text-align: right;
  }
</style>
