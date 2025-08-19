export interface EmergencyContact {
  id: string;
  name: string;
  phoneNumber: string;
  relationship: string;
}

export interface SafetyAlert {
  id: string;
  timestamp: Date;
  type: 'high_noise' | 'low_light' | 'location_change' | 'manual' | 'fall_detected' | 'violence_detected' | 'scream_detected' | 'brake_sound' | 'high_stress';
  location: {
    latitude: number;
    longitude: number;
  };
  description: string;
  resolved: boolean;
  reportedBy?: string;
  isOwnAlert: boolean;
  sensorData?: {
    accelerometer?: { x: number; y: number; z: number; magnitude: number };
    heartRate?: number;
    audioPattern?: string;
    stressLevel?: number;
  };
}

export interface Incident {
  id: string;
  type: 'theft' | 'assault' | 'fire' | 'accident' | 'suspicious' | 'emergency';
  location: {
    latitude: number;
    longitude: number;
  };
  urgency: 'low' | 'medium' | 'high' | 'critical';
  emoji: string;
  title: string;
  description: string;
  timestamp: Date;
  reportedBy?: string;
  reportCount?: number;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface AccelerometerData {
  x: number;
  y: number;
  z: number;
  magnitude: number;
  timestamp: Date;
}

export interface AudioPatternData {
  type: 'scream' | 'brake_sound' | 'glass_break' | 'alarm' | 'explosion' | 'unknown';
  confidence: number;
  volume: number;
  timestamp: Date;
}

export interface HeartRateData {
  bpm: number;
  variability: number;
  stressLevel: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

export interface SensorData {
  accelerometer: AccelerometerData;
  audioPattern: AudioPatternData | null;
  heartRate: HeartRateData;
  isMonitoring: boolean;
}

export interface UserSettings {
  id: string;
  emergencyContacts: EmergencyContact[];
  noiseThreshold: number;
  lightThreshold: number;
  locationTracking: boolean;
  autoAlert: boolean;
  alertDelay: number; // seconds
}

export type RootStackParamList = {
  Main: undefined;
  EmergencyContacts: undefined;
  Settings: undefined;
  AlertHistory: undefined;
};