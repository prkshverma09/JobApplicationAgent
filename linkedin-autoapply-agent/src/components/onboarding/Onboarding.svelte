<script lang="ts">
  import Step1_Welcome from './Step1_Welcome.svelte';
  import Step2_Resume from './Step2_Resume.svelte';
  import Step3_Preferences from './Step3_Preferences.svelte';
  import Step4_Warmup from './Step4_Warmup.svelte';
  import Step5_Complete from './Step5_Complete.svelte';

  let currentStep = 1;

  function nextStep() {
    currentStep++;
  }

  function prevStep() {
    currentStep--;
  }
</script>

<main>
  <h1>Welcome to the AutoApply Agent</h1>

  <div class="wizard-container">
    {#if currentStep === 1}
      <Step1_Welcome on:next={nextStep} />
    {:else if currentStep === 2}
      <Step2_Resume on:next={nextStep} on:prev={prevStep} />
    {:else if currentStep === 3}
      <Step3_Preferences on:next={nextStep} on:prev={prevStep} />
    {:else if currentStep === 4}
      <Step4_Warmup on:next={nextStep} on:prev={prevStep} />
    {:else if currentStep === 5}
      <Step5_Complete />
    {/if}
  </div>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: 100vh;
    font-family: sans-serif;
  }
  .wizard-container {
    border: 1px solid #ccc;
    padding: 2rem;
    border-radius: 8px;
    width: 600px;
    min-height: 400px;
  }
</style>
