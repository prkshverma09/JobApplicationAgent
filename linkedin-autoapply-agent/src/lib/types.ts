/**
 * Data schema for the user's core profile information.
 */
export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  // A key-value store for answers to custom questions.
  // e.g., { "work_authorization": "Yes", "salary_expectation": "100000" }
  customAnswers: Record<string, string>;
}

/**
 * Data schema for the user's job search preferences.
 */
export interface JobPreferences {
  jobTitles: string[];
  locations: string[];
  salaryExpectation: number;
  remoteOnly: boolean;
  companyBlacklist: string[];
  // The minimum match score (0-100) for a job to be considered for application.
  minimumMatchThreshold: number;
}

/**
 * Data schema for the structured representation of a parsed resume.
 */
export interface ParsedResume {
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
  workExperience: Array<{
    jobTitle: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    graduationDate: string;
  }>;
  skills: string[];
}

/**
 * Data schema for logging the history of application attempts.
 */
export type ApplicationStatus = 'SUCCESS' | 'SKIPPED_NO_MATCH' | 'FAILED_ERROR' | 'PENDING_INPUT';

export interface ApplicationHistoryEntry {
  jobTitle: string;
  company: string;
  date: string; // ISO 8601 format
  status: ApplicationStatus;
  url: string;
}

/**
 * Represents the entire data structure stored in chrome.storage.local.
 */
export interface LocalStorageData {
  userProfile?: UserProfile;
  jobPreferences?: JobPreferences;
  parsedResume?: ParsedResume;
  applicationHistory?: ApplicationHistoryEntry[];
}
