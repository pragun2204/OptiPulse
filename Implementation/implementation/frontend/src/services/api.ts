import { 
  VitalMeasurement, 
  DoctorAppointment, 
  HistoryRecord, 
  UserProfile, 
  MonitoringSettings,
  ServerSyncPayload 
} from '../types/health';

import { getApiBaseUrl } from './platform';

const apiBaseUrl = () => getApiBaseUrl();

// Default initial state directly matching reference collage
export const INITIAL_VITALS: VitalMeasurement = {
  heartRate: 82,
  respirationRate: 16,
  spo2: 98,
  bloodPressure: {
    systolic: 120,
    diastolic: 80
  },
  stressLevel: 'Low',
  stressPercentage: 22,
  bodyTemperature: 36.6,
  sleepQuality: 'Good 85%',
  timestamp: new Date().toISOString()
};

export const INITIAL_APPOINTMENTS: DoctorAppointment[] = [
  {
    id: 'apt-1',
    doctorName: 'Dr. Fatima Syed',
    specialty: 'Orthopedic',
    date: '2 April 2025',
    avatarUrl: '/assets/doc1.png'
  },
  {
    id: 'apt-2',
    doctorName: 'Dr. Kristy John',
    specialty: 'Gynecologist',
    date: '5 April 2025',
    avatarUrl: '/assets/doc2.png'
  },
  {
    id: 'apt-3',
    doctorName: 'Dr. Reza Khan',
    specialty: 'Psychology',
    date: '12 May 2025',
    avatarUrl: '/assets/doc3.png'
  }
];

export const INITIAL_HISTORY: HistoryRecord[] = [
  {
    id: 'rec-1',
    date: '10 September 2025',
    time: '10:39 PM',
    heartRate: 84,
    respirationRate: 15,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 180
  },
  {
    id: 'rec-2',
    date: '10 September 2025',
    time: '10:32 AM',
    heartRate: 84,
    respirationRate: 15,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 150
  },
  {
    id: 'rec-3',
    date: '10 September 2025',
    time: '11:32 AM',
    heartRate: 84,
    respirationRate: 15,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 210
  },
  {
    id: 'rec-4',
    date: '10 September 2025',
    time: '11:32 AM',
    heartRate: 84,
    respirationRate: 15,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 180
  },
  {
    id: 'rec-5',
    date: '8 April 2025',
    time: '10:30 AM',
    heartRate: 82,
    respirationRate: 16,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 240
  },
  {
    id: 'rec-6',
    date: '7 April 2025',
    time: '10:30 AM',
    heartRate: 90,
    respirationRate: 17,
    spo2: 95,
    status: 'Elevated',
    durationSeconds: 180
  },
  {
    id: 'rec-7',
    date: '6 April 2025',
    time: '09:30 AM',
    heartRate: 90,
    respirationRate: 14,
    spo2: 95,
    status: 'Normal',
    durationSeconds: 180
  },
  {
    id: 'rec-8',
    date: '6 April 2025',
    time: '09:30 AM',
    heartRate: 72,
    respirationRate: 14,
    spo2: 97,
    status: 'Normal',
    durationSeconds: 180
  }
];

export const INITIAL_PROFILE: UserProfile = {
  fullName: 'John Doe',
  email: 'john.doe@example.com',
  age: 28,
  gender: 'Male',
  height: '175 cm',
  weight: '70 kg',
  activityLevel: 'Moderate',
  medicalConditions: 'None',
  avatarUrl: '/assets/profile_user.png'
};

export const INITIAL_SETTINGS: MonitoringSettings = {
  heartRateMonitoring: true,
  respirationRateMonitoring: true,
  spo2Monitoring: true,
  stressLevelMonitoring: false,
  realTimeAlerts: false
};

export const INITIAL_TRENDS = [
  { date: 'Apr 2', hr: 72, rr: 15, spo2: 98 },
  { date: 'Apr 3', hr: 76, rr: 16, spo2: 97 },
  { date: 'Apr 4', hr: 68, rr: 14, spo2: 99 },
  { date: 'Apr 5', hr: 82, rr: 16, spo2: 98 },
  { date: 'Apr 6', hr: 90, rr: 17, spo2: 95 },
  { date: 'Apr 7', hr: 75, rr: 14, spo2: 98 },
  { date: 'Apr 8', hr: 82, rr: 16, spo2: 98 }
];

// In-memory store fallback with localStorage persistence
class LocalHealthStore {
  private vitals: VitalMeasurement = INITIAL_VITALS;
  private history: HistoryRecord[] = INITIAL_HISTORY;
  private profile: UserProfile = INITIAL_PROFILE;
  private settings: MonitoringSettings = INITIAL_SETTINGS;

  constructor() {
    try {
      const savedHistory = localStorage.getItem('optipulse_history');
      if (savedHistory) this.history = JSON.parse(savedHistory);
      const savedProfile = localStorage.getItem('optipulse_profile');
      if (savedProfile) this.profile = JSON.parse(savedProfile);
      const savedSettings = localStorage.getItem('optipulse_settings');
      if (savedSettings) this.settings = JSON.parse(savedSettings);
    } catch (e) {
      // Local storage disabled or error
    }
  }

  getVitals(): VitalMeasurement {
    return this.vitals;
  }

  setVitals(v: VitalMeasurement) {
    this.vitals = v;
  }

  getHistory(): HistoryRecord[] {
    return this.history;
  }

  setHistory(h: HistoryRecord[]) {
    this.history = h;
    try {
      localStorage.setItem('optipulse_history', JSON.stringify(this.history));
    } catch (e) {}
  }

  addHistoryRecord(record: Omit<HistoryRecord, 'id'>): HistoryRecord {
    const newRecord: HistoryRecord = {
      ...record,
      id: `rec-${Date.now()}`
    };
    this.history = [newRecord, ...this.history];
    try {
      localStorage.setItem('optipulse_history', JSON.stringify(this.history));
    } catch (e) {}
    return newRecord;
  }

  getProfile(): UserProfile {
    return this.profile;
  }

  updateProfile(profile: Partial<UserProfile>): UserProfile {
    this.profile = { ...this.profile, ...profile };
    try {
      localStorage.setItem('optipulse_profile', JSON.stringify(this.profile));
    } catch (e) {}
    return this.profile;
  }

  getSettings(): MonitoringSettings {
    return this.settings;
  }

  updateSettings(settings: Partial<MonitoringSettings>): MonitoringSettings {
    this.settings = { ...this.settings, ...settings };
    try {
      localStorage.setItem('optipulse_settings', JSON.stringify(this.settings));
    } catch (e) {}
    return this.settings;
  }
}

export const localStore = new LocalHealthStore();

// ============================================================================
// API CLIENT LAYER WITH INSTANTANEOUS SERVER CHANGE SYNCHRONIZATION
// ============================================================================

export const healthApi = {
  /**
   * Subscribes to live server changes.
   * If any changes are made on the server (vitals, history, profile, settings),
   * this immediately updates the client application!
   */
  subscribeServerSync(onSync: (data: ServerSyncPayload) => void): () => void {
    let lastVersion = 0;
    let isActive = true;

    const poll = async () => {
      if (!isActive) return;
      try {
        const res = await fetch(`${apiBaseUrl()}/api/server-sync`, { cache: 'no-store' });
        if (res.ok) {
          const payload: ServerSyncPayload = await res.json();
          if (payload.version && payload.version !== lastVersion) {
            lastVersion = payload.version;
            // Update local memory store
            if (payload.vitals) localStore.setVitals(payload.vitals);
            if (payload.profile) localStore.updateProfile(payload.profile);
            if (payload.settings) localStore.updateSettings(payload.settings);
            if (payload.history) localStore.setHistory(payload.history);
            // Notify UI
            onSync(payload);
          }
        }
      } catch (e) {
        // Silent backoff
      }
    };

    // Initial check
    poll();
    // Poll every 2.5 seconds for instant reflection of server modifications
    const timer = setInterval(poll, 2500);

    return () => {
      isActive = false;
      clearInterval(timer);
    };
  },

  async getVitals(): Promise<VitalMeasurement> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/vitals/current`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        localStore.setVitals(data);
        return data;
      }
    } catch (e) {}
    return localStore.getVitals();
  },

  async getAppointments(): Promise<DoctorAppointment[]> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/appointments`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return INITIAL_APPOINTMENTS;
  },

  async getHistory(): Promise<HistoryRecord[]> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/history`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        localStore.setHistory(data);
        return data;
      }
    } catch (e) {}
    return localStore.getHistory();
  },

  async saveSession(record: Omit<HistoryRecord, 'id'>): Promise<HistoryRecord> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/sessions/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.addHistoryRecord(record);
  },

  async getProfile(): Promise<UserProfile> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/profile`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        localStore.updateProfile(data);
        return data;
      }
    } catch (e) {}
    return localStore.getProfile();
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        const data = await res.json();
        return data.profile || localStore.updateProfile(profile);
      }
    } catch (e) {}
    return localStore.updateProfile(profile);
  },

  async getSettings(): Promise<MonitoringSettings> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/settings`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        localStore.updateSettings(data);
        return data;
      }
    } catch (e) {}
    return localStore.getSettings();
  },

  async updateSettings(settings: Partial<MonitoringSettings>): Promise<MonitoringSettings> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        const data = await res.json();
        return data.settings || localStore.updateSettings(settings);
      }
    } catch (e) {}
    return localStore.updateSettings(settings);
  },

  async askAssistant(message: string): Promise<{ reply: string; action: string }> {
    try {
      const res = await fetch(`${apiBaseUrl()}/api/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    // Fallback response
    return {
      reply: "Your physiological signals show normal hemodynamic stability. Be sure to stay hydrated and take deep, calming breaths.",
      action: "start_exercise"
    };
  }
};
