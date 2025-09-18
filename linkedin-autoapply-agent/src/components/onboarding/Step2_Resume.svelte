<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let fileInput: HTMLInputElement;
  let selectedFile: File | null = null;
  let isParsing = false;

  function handleFileSelect() {
    selectedFile = fileInput.files ? fileInput.files[0] : null;
  }

  async function handleUpload() {
    if (!selectedFile) return;

    isParsing = true;

    // In a real scenario, we would read the file and send it to the background script.
    // The background script would then parse it and store the result.
    // For now, we'll just simulate the process with a timeout.

    console.log("Sending file to background for parsing:", selectedFile.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileBuffer = event.target?.result as ArrayBuffer;

      chrome.runtime.sendMessage({ type: 'PARSE_RESUME', payload: fileBuffer }, (response) => {
        if (response && response.success) {
          console.log("Resume parsed and stored:", response.payload);
          dispatch('next');
        } else {
          alert('Failed to parse resume. Please try another file. Error: ' + response?.error);
        }
        isParsing = false;
      });
    };
    reader.onerror = () => {
        alert('Error reading file.');
        isParsing = false;
    }
    reader.readAsArrayBuffer(selectedFile);
  }
</script>

<div class="step-container">
  <h2>Step 2: Upload Your Resume</h2>
  <p>
    Please upload your resume in PDF or DOCX format. This will be used to automatically
    fill in parts of your job applications. Your resume data will be stored locally
    on your computer and will not be sent to any external servers.
  </p>

  <input type="file" bind:this={fileInput} on:change={handleFileSelect} accept=".pdf,.docx" />

  {#if selectedFile}
    <p>Selected file: {selectedFile.name}</p>
  {/if}

  <div class="navigation">
    <button on:click={() => dispatch('prev')}>Previous</button>
    <button on:click={handleUpload} disabled={!selectedFile || isParsing}>
      {#if isParsing}
        Parsing...
      {:else}
        Upload & Continue
      {/if}
    </button>
  </div>
</div>

<style>
  .navigation {
    margin-top: 2rem;
    display: flex;
    justify-content: space-between;
  }
  input[type="file"] {
    margin: 1rem 0;
  }
</style>
