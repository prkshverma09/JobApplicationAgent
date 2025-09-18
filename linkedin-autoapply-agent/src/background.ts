import { storage } from './lib/storage';
import type { ApplicationHistoryEntry, ApplicationStatus, ParsedResume } from './lib/types';
import pdfParse from 'pdf-parse';

console.log("Background script loaded.");

enum AgentState {
  IDLE = 'IDLE',
  SCRAPING_JOBS = 'SCRAPING_JOBS',
  PROCESSING_JOB = 'PROCESSING_JOB',
  PAUSED = 'PAUSED',
}

let currentState: AgentState = AgentState.IDLE;
let jobQueue: string[] = [];
let currentJobTabId: number | null = null;

// --- State Management ---

function updateState(newState: AgentState) {
  console.log(`State changed from ${currentState} to ${newState}`);
  currentState = newState;
  // TODO: Broadcast state change to UI components
}

// --- Core Logic ---

async function startProcessingQueue() {
  if (currentState === AgentState.PROCESSING_JOB || jobQueue.length === 0) {
    if (jobQueue.length === 0) {
        updateState(AgentState.IDLE);
    }
    return;
  }

  updateState(AgentState.PROCESSING_JOB);
  const jobUrl = jobQueue.shift();
  if (!jobUrl) {
    updateState(AgentState.IDLE);
    return;
  }

  console.log(`Processing job: ${jobUrl}`);
  // Find the tab where the content script is running or open a new one
  // For now, we assume the content script is on an active LinkedIn tab.
  // A more robust implementation would manage tabs explicitly.
  chrome.tabs.query({ url: "*://*.linkedin.com/jobs/*" }, (tabs) => {
    if (tabs.length > 0) {
        currentJobTabId = tabs[0].id;
        if(currentJobTabId) {
            chrome.tabs.sendMessage(currentJobTabId, { type: 'PROCESS_JOB', url: jobUrl });
        }
    } else {
        console.error("No active LinkedIn job search tab found.");
        updateState(AgentState.IDLE);
    }
  });
}


// --- Helper Functions ---

/**
 * Parses raw text from a resume into a structured ParsedResume object.
 * This is a best-effort implementation and may not work for all resume formats.
 * @param text The raw text from the resume.
 * @returns A ParsedResume object.
 */
function structureResumeText(text: string): ParsedResume {
  const resume: ParsedResume = {
    contactInfo: { name: '', email: '', phone: '' },
    workExperience: [],
    education: [],
    skills: [],
  };

  // Very basic parsing using regex - this would need to be much more robust
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/;
  const phoneRegex = /(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/;

  const emailMatch = text.match(emailRegex);
  if (emailMatch) resume.contactInfo.email = emailMatch[0];

  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch) resume.contactInfo.phone = phoneMatch[0];

  // Assume the name is the first line
  resume.contactInfo.name = text.substring(0, text.indexOf('\n')).trim();

  // Crude section splitting
  const skillsSection = text.match(/skills\s*([\s\S]*?)(experience|education|$)/i);
  if (skillsSection && skillsSection[1]) {
    resume.skills = skillsSection[1].split('\n').map(s => s.trim()).filter(Boolean);
  }

  // Placeholder for experience and education parsing which is significantly more complex
  console.warn("Work Experience and Education parsing is not fully implemented.");

  return resume;
}


// --- Message Handling ---

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Background script received message:", message);

  switch (message.type) {
    case 'START_AUTOMATION':
      if (currentState === AgentState.IDLE) {
        updateState(AgentState.SCRAPING_JOBS);
        // Instruct content script to find jobs
        // This assumes a LinkedIn job search page is already open.
        chrome.tabs.query({ url: "*://*.linkedin.com/jobs/search/*" }, (tabs) => {
            if(tabs.length > 0 && tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'SCRAPE_JOB_LISTINGS' });
            } else {
                console.error("Please navigate to a LinkedIn job search page first.");
                updateState(AgentState.IDLE);
            }
        });
      }
      break;

    case 'STOP_AUTOMATION':
      updateState(AgentState.IDLE);
      jobQueue = [];
      console.log("Automation stopped and queue cleared.");
      break;

    case 'JOB_URLS_FOUND':
      jobQueue.push(...message.urls);
      console.log(`Added ${message.urls.length} jobs to the queue. Total: ${jobQueue.length}`);
      startProcessingQueue();
      break;

    case 'JOB_PROCESSED':
      // A job application attempt has finished (success or fail)
      const { status, jobDetails } = message.payload;
      const historyEntry: ApplicationHistoryEntry = {
        ...jobDetails,
        date: new Date().toISOString(),
        status: status as ApplicationStatus,
      };
      storage.addApplicationHistoryEntry(historyEntry);
      console.log(`Job processed with status: ${status}.`);
      // Process the next job after a delay
      setTimeout(startProcessingQueue, 5000); // 5-second delay
      break;

    case 'GET_STATUS':
      sendResponse({ state: currentState, queueSize: jobQueue.length });
      break;

    case 'PARSE_RESUME':
      const fileBuffer = message.payload as ArrayBuffer;
      pdfParse(fileBuffer).then(data => {
        console.log("Resume parsed successfully. Text length:", data.text.length);
        const parsedResume = structureResumeText(data.text);
        storage.setParsedResume(parsedResume);
        // Also pre-fill user profile with resume contact info
        storage.getUserProfile().then(profile => {
            const newProfile = profile || { name: '', email: '', phone: '', customAnswers: {} };
            newProfile.name = parsedResume.contactInfo.name;
            newProfile.email = parsedResume.contactInfo.email;
            newProfile.phone = parsedResume.contactInfo.phone;
            storage.setUserProfile(newProfile);
        });

        sendResponse({ success: true, payload: parsedResume });
      }).catch(error => {
        console.error("Failed to parse PDF:", error);
        sendResponse({ success: false, error: "Failed to parse PDF." });
      });
      return true; // Important for async response
  }

  // Return true to indicate that we will send a response asynchronously
  return true;
});


// --- Initial Setup ---

chrome.runtime.onInstalled.addListener((details) => {
  console.log("LinkedIn AutoApply Agent installed.");

  // On first install, open the onboarding page
  if (details.reason === 'install') {
    chrome.tabs.create({
      url: 'onboarding.html'
    });
  }

  // Initialize storage
  storage.getApplicationHistory().then(history => {
    if(!history) {
        storage.setApplicationHistory([]);
    }
  });
});
