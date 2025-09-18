<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { storage } from '../../lib/storage';
  import type { JobPreferences } from '../../lib/types';

  const dispatch = createEventDispatcher();

  let preferences: JobPreferences = {
    jobTitles: [],
    locations: [],
    salaryExpectation: 80000,
    remoteOnly: false,
    companyBlacklist: [],
    minimumMatchThreshold: 75,
  };

  let jobTitlesInput = '';
  let locationsInput = '';
  let companyBlacklistInput = '';

  onMount(async () => {
    const savedPrefs = await storage.getJobPreferences();
    if (savedPrefs) {
      preferences = savedPrefs;
      jobTitlesInput = savedPrefs.jobTitles.join(', ');
      locationsInput = savedPrefs.locations.join(', ');
      companyBlacklistInput = savedPrefs.companyBlacklist.join(', ');
    }
  });

  function parseInput(input: string): string[] {
    return input.split(',').map(item => item.trim()).filter(Boolean);
  }

  async function saveAndContinue() {
    preferences.jobTitles = parseInput(jobTitlesInput);
    preferences.locations = parseInput(locationsInput);
    preferences.companyBlacklist = parseInput(companyBlacklistInput);

    await storage.setJobPreferences(preferences);
    dispatch('next');
  }
</script>

<div class="step-container">
  <h2>Step 3: Set Your Job Preferences</h2>
  <p>Tell us what you're looking for. You can change these settings later.</p>

  <form on:submit|preventDefault={saveAndContinue}>
    <label>
      Job Titles (comma-separated)
      <input type="text" bind:value={jobTitlesInput} placeholder="e.g., Software Engineer, Frontend Developer" />
    </label>

    <label>
      Locations (comma-separated)
      <input type="text" bind:value={locationsInput} placeholder="e.g., New York, Remote" />
    </label>

    <label>
      <input type="checkbox" bind:checked={preferences.remoteOnly} />
      Remote jobs only
    </label>

    <label>
      Minimum Annual Salary (USD)
      <input type="number" bind:value={preferences.salaryExpectation} step="1000" />
    </label>

    <label>
      Minimum Match Score ({preferences.minimumMatchThreshold}%)
      <input type="range" bind:value={preferences.minimumMatchThreshold} min="50" max="100" />
    </label>

    <label>
      Company Blacklist (comma-separated)
      <input type="text" bind:value={companyBlacklistInput} placeholder="Companies to ignore" />
    </label>

    <div class="navigation">
      <button type="button" on:click={() => dispatch('prev')}>Previous</button>
      <button type="submit">Save & Continue</button>
    </div>
  </form>
</div>

<style>
  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  input[type="text"], input[type="number"] {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 4px;
  }
  .navigation {
    margin-top: 2rem;
    display: flex;
    justify-content: space-between;
  }
</style>
