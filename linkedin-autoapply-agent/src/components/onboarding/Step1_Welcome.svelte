<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let acknowledged = false;

  function proceed() {
    if (acknowledged) {
      dispatch('next');
    }
  }
</script>

<div class="step-container">
  <h2>Step 1: Welcome & Important Notice</h2>
  <p>
    Welcome to the LinkedIn AutoApply Agent. This tool is designed to automate the process
    of applying for jobs on your behalf.
  </p>
  <div class="warning">
    <strong>Please read carefully:</strong> Using automation tools on LinkedIn is against their
    User Agreement. While this tool is designed to mimic human behavior to minimize risk,
    using it could potentially lead to restrictions on your LinkedIn account. Use this tool
    at your own risk.
  </div>

  <label>
    <input type="checkbox" bind:checked={acknowledged} />
    I have read and understood the risks involved.
  </label>

  <div class="navigation">
    <button on:click={proceed} disabled={!acknowledged}>
      Agree & Continue
    </button>
  </div>
</div>

<style>
  .warning {
    background-color: #fffbe6;
    border: 1px solid #ffe58f;
    padding: 1rem;
    border-radius: 4px;
    margin: 1rem 0;
  }
  label {
    display: flex;
    align-items: center;
    margin: 1rem 0;
  }
  input[type="checkbox"] {
    margin-right: 0.5rem;
  }
  .navigation {
    margin-top: 2rem;
    text-align: right;
  }
  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
