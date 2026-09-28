import { VitalMeasurement, DoctorAppointment, HistoryRecord, UserProfile, MonitoringSettings } from '../types/health';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';

// Default initial state directly from the reference collage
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
    date: '8 April 2025',
    time: '10:30 AM',
    heartRate: 82,
    respirationRate: 16,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 180
  },
  {
    id: 'rec-2',
    date: '8 April 2025',
    time: '09:30 AM',
    heartRate: 78,
    respirationRate: 15,
    spo2: 97,
    status: 'Normal',
    durationSeconds: 150
  },
  {
    id: 'rec-3',
    date: '7 April 2025',
    time: '10:30 AM',
    heartRate: 88,
    respirationRate: 18,
    spo2: 96,
    status: 'Normal',
    durationSeconds: 210
  },
  {
    id: 'rec-4',
    date: '7 April 2025',
    time: '09:30 AM',
    heartRate: 75,
    respirationRate: 14,
    spo2: 98,
    status: 'Normal',
    durationSeconds: 180
  },
  {
    id: 'rec-5',
    date: '6 April 2025',
    time: '10:30 AM',
    heartRate: 90,
    respirationRate: 17,
    spo2: 95,
    status: 'Elevated',
    durationSeconds: 240
  },
  {
    id: 'rec-6',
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
  stressLevelMonitoring: true,
  realTimeAlerts: true
};

export const INITIAL_TRENDS = [
  { date: 'Apr 2', hr: 72, rr: 15, spo2: 98 },
  { date: 'Apr 3', hr: 76, rr: 16, spo2: 97 },
  { date: 'Apr 4', hr: 70, rr: 14, spo2: 99 },
  { date: 'Apr 5', hr: 74, rr: 15, spo2: 98 },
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

  getHistory(): HistoryRecord[] {
    return this.history;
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

// API Client Layer - attempts FastAPI first, seamlessly falls back to localStore
export const healthApi = {
  async getVitals(): Promise<VitalMeasurement> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/vitals/current`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.getVitals();
  },

  async getAppointments(): Promise<DoctorAppointment[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/appointments`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return INITIAL_APPOINTMENTS;
  },

  async getHistory(): Promise<HistoryRecord[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/history`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.getHistory();
  },

  async saveSession(record: Omit<HistoryRecord, 'id'>): Promise<HistoryRecord> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sessions/save`, {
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
      const res = await fetch(`${API_BASE_URL}/api/profile`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.getProfile();
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.updateProfile(profile);
  },

  async getSettings(): Promise<MonitoringSettings> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings`, { method: 'GET' });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.getSettings();
  },

  async updateSettings(settings: Partial<MonitoringSettings>): Promise<MonitoringSettings> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return localStore.updateSettings(settings);
  }
};
