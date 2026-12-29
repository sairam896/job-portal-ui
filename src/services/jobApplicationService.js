import { delay } from '../utils/delay';
import { jobs } from '../data/mockData';

// Demo job seeker accounts (mirrors the dummy users in AuthContext)
const DEMO_JOB_SEEKERS = [
  { id: 3, name: 'Alex Brown', email: 'jobseeker@email.com', phone: '+1 (555) 123-4567' },
  { id: 4, name: 'Emma Davis', email: 'candidate@email.com', phone: '+1 (555) 234-5678' },
];

const getCurrentUserId = () => {
  const user = JSON.parse(localStorage.getItem('jobPortalUser') || 'null');
  return user?.userId || user?.id;
};

const getStorageKey = () => `jobApplications_${getCurrentUserId()}`;
const getApplications = () => JSON.parse(localStorage.getItem(getStorageKey()) || '[]');
const saveApplications = (apps) => localStorage.setItem(getStorageKey(), JSON.stringify(apps));

/**
 * Apply for a job
 */
export const applyForJob = async (jobId, coverLetter = '') => {
  await delay();
  const apps = getApplications();
  const newApp = {
    id: Date.now(),
    jobId,
    coverLetter,
    status: 'Applied',
    appliedAt: new Date().toISOString(),
  };
  apps.push(newApp);
  saveApplications(apps);
  return newApp;
};

/**
 * Withdraw an application
 */
export const withdrawApplication = async (jobId) => {
  await delay();
  const apps = getApplications().filter(a => a.jobId !== jobId);
  saveApplications(apps);
};

/**
 * Get all applications for the current user
 */
export const getMyApplications = async () => {
  await delay();
  const apps = getApplications();
  const globalPostedJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
  const allJobs = [...jobs, ...globalPostedJobs];
  return apps.map(app => {
    const job = allJobs.find(j => j.id === app.jobId) || {};
    return {
      id: app.id,
      appliedAt: app.appliedAt,
      status: app.status,
      coverLetter: app.coverLetter,
      job,
    };
  });
};

/**
 * Get all applied job IDs for the current user
 */
export const getAppliedJobIds = async () => {
  await delay();
  return getApplications().map(a => a.jobId);
};

/**
 * Check if user has applied for a job
 */
export const hasApplied = async (jobId) => {
  await delay();
  return getApplications().some(a => a.jobId === jobId);
};

// Look up the applicant's account (demo or registered) by id
const findApplicantAccount = (userId) => {
  const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  return [...DEMO_JOB_SEEKERS, ...registeredUsers].find(u => String(u.id) === String(userId)) || null;
};

/**
 * Get all applications for a specific job (Employer)
 */
export const getApplicationsByJob = async (jobId) => {
  await delay();
  const allApps = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith('jobApplications_')) {
      const apps = JSON.parse(localStorage.getItem(key) || '[]');
      const userId = key.replace('jobApplications_', '');
      const account = findApplicantAccount(userId);
      const userProfile = JSON.parse(localStorage.getItem(`userProfile_${userId}`) || 'null');
      apps.filter(a => String(a.jobId) === String(jobId)).forEach(app => {
        allApps.push({
          ...app,
          userId,
          userName: account?.name || `Applicant ${userId}`,
          userEmail: account?.email || 'Not provided',
          userMobileNumber: account?.mobileNumber || account?.phone || '',
          userProfile: userProfile
            ? {
                ...userProfile,
                resume: userProfile.resumeData || null,
                profilePicture: userProfile.profilePictureData || null,
              }
            : null,
        });
      });
    }
  }
  return allApps;
};

/**
 * Get all applications for the employer's company
 */
export const getCompanyApplications = async () => {
  await delay();
  return [];
};

/**
 * Update application status (Employer)
 */
export const updateApplicationStatus = async (applicationId, status, notes = '') => {
  await delay();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith('jobApplications_')) {
      const apps = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = apps.findIndex(a => a.id === applicationId);
      if (idx !== -1) {
        apps[idx].status = status;
        apps[idx].notes = notes;
        localStorage.setItem(key, JSON.stringify(apps));
        return apps[idx];
      }
    }
  }
  throw new Error('Application not found');
};
