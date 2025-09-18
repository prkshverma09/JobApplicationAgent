<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();
</script>

<div class="step-container">
  <h2>Step 4: Account Safety Protocol</h2>
  <p>
    To protect your LinkedIn account, the agent needs to act like a human. Applying to
    hundreds of jobs on the first day is a recipe for getting flagged.
  </p>
  <div class="warning">
    <strong>Account Warm-up Recommended:</strong> We strongly recommend starting with a low
    daily application limit (e.g., 10-15 applications per day) for the first week.
    You can gradually increase this limit over time from the main options page.
  </div>
  <p>
    This "warm-up" period helps your account activity appear natural and significantly
    reduces the risk of detection.
  </p>

  <div class="navigation">
    <button on:click={() => dispatch('prev')}>Previous</button>
    <button on:click={() => dispatch('next')}>Understood & Continue</button>
  </div>
</div>

<style>
  .warning {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;
    padding: 1rem;
    border-radius: 4px;
    margin: 1rem 0;
  }
  .navigation {
    margin-top: 2rem;
    display: flex;
    justify-content: space-between;
  }
</style>
