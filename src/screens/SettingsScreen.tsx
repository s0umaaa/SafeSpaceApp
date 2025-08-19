import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WebSlider = ({ value, onValueChange, minimumValue, maximumValue, step = 1 }: {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  step?: number;
}) => {
  return (
    <input
      type="range"
      min={minimumValue}
      max={maximumValue}
      step={step}
      value={value}
      onChange={(e) => onValueChange(Number(e.target.value))}
      style={{
        width: '100%',
        height: 40,
        accentColor: '#1976D2',
      }}
    />
  );
};

const SettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState({
    locationTracking: true,
    autoAlert: true,
    noiseMonitoring: true,
    lightMonitoring: true,
    noiseThreshold: 70,
    lightThreshold: 30,
    alertDelay: 30,
    batteryOptimization: true,
    dataSharing: false,
    notifications: true,
  });

  const updateSetting = <K extends keyof typeof settings>(
    key: K,
    value: typeof settings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset Settings',
      'Reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              locationTracking: true,
              autoAlert: true,
              noiseMonitoring: true,
              lightMonitoring: true,
              noiseThreshold: 70,
              lightThreshold: 30,
              alertDelay: 30,
              batteryOptimization: true,
              dataSharing: false,
              notifications: true,
            });
            Alert.alert('Complete', 'Settings have been reset to defaults.');
          },
        },
      ]
    );
  };

  const exportSettings = () => {
    Alert.alert(
      'Export Settings',
      'Save settings as a file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            Alert.alert('Complete', 'Settings file has been saved.');
          },
        },
      ]
    );
  };

  const SettingRow = ({ 
    icon, 
    title, 
    subtitle, 
    children 
  }: { 
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Ionicons name={icon} size={24} color="#1976D2" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {children}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monitoring Settings</Text>
        
        <SettingRow
          icon="location"
          title="Location Tracking"
          subtitle="Monitor location changes"
        >
          <Switch
            value={settings.locationTracking}
            onValueChange={(value) => updateSetting('locationTracking', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.locationTracking ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>

        <SettingRow
          icon="volume-high"
          title="Noise Monitoring"
          subtitle="Monitor ambient sound levels"
        >
          <Switch
            value={settings.noiseMonitoring}
            onValueChange={(value) => updateSetting('noiseMonitoring', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.noiseMonitoring ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>

        <SettingRow
          icon="sunny"
          title="Light Monitoring"
          subtitle="Monitor ambient light levels"
        >
          <Switch
            value={settings.lightMonitoring}
            onValueChange={(value) => updateSetting('lightMonitoring', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.lightMonitoring ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Threshold Settings</Text>
        
        <View style={styles.sliderContainer}>
          <SettingRow
            icon="volume-medium"
            title="Noise Threshold"
            subtitle={`Alert at ${settings.noiseThreshold} dB or above`}
          >
            <Text style={styles.sliderValue}>{settings.noiseThreshold}</Text>
          </SettingRow>
          <WebSlider
            value={settings.noiseThreshold}
            onValueChange={(value) => updateSetting('noiseThreshold', Math.round(value))}
            minimumValue={30}
            maximumValue={100}
          />
        </View>

        <View style={styles.sliderContainer}>
          <SettingRow
            icon="moon"
            title="Light Threshold"
            subtitle={`Alert at ${settings.lightThreshold}% or below`}
          >
            <Text style={styles.sliderValue}>{settings.lightThreshold}</Text>
          </SettingRow>
          <WebSlider
            value={settings.lightThreshold}
            onValueChange={(value) => updateSetting('lightThreshold', Math.round(value))}
            minimumValue={0}
            maximumValue={80}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alert Settings</Text>
        
        <SettingRow
          icon="alert-circle"
          title="Auto Alert"
          subtitle="Automatically notify when danger is detected"
        >
          <Switch
            value={settings.autoAlert}
            onValueChange={(value) => updateSetting('autoAlert', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.autoAlert ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>

        <View style={styles.sliderContainer}>
          <SettingRow
            icon="timer"
            title="Alert Delay"
            subtitle={`Send after ${settings.alertDelay} seconds`}
          >
            <Text style={styles.sliderValue}>{settings.alertDelay}s</Text>
          </SettingRow>
          <WebSlider
            value={settings.alertDelay}
            onValueChange={(value) => updateSetting('alertDelay', value)}
            minimumValue={5}
            maximumValue={120}
            step={5}
          />
        </View>

        <SettingRow
          icon="notifications"
          title="Push Notifications"
          subtitle="Receive notifications from the app"
        >
          <Switch
            value={settings.notifications}
            onValueChange={(value) => updateSetting('notifications', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.notifications ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Settings</Text>
        
        <SettingRow
          icon="battery-charging"
          title="Battery Optimization"
          subtitle="Reduce background power consumption"
        >
          <Switch
            value={settings.batteryOptimization}
            onValueChange={(value) => updateSetting('batteryOptimization', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.batteryOptimization ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>

        <SettingRow
          icon="shield-checkmark"
          title="Data Sharing"
          subtitle="Share data to improve safety features"
        >
          <Switch
            value={settings.dataSharing}
            onValueChange={(value) => updateSetting('dataSharing', value)}
            trackColor={{ false: '#767577', true: '#BBDEFB' }}
            thumbColor={settings.dataSharing ? '#1976D2' : '#f4f3f4'}
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.actionButton} onPress={exportSettings}>
          <Ionicons name="download" size={20} color="#1976D2" />
          <Text style={styles.actionButtonText}>Export Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.resetButton]}
          onPress={resetToDefaults}
        >
          <Ionicons name="refresh" size={20} color="#F44336" />
          <Text style={[styles.actionButtonText, styles.resetButtonText]}>
            Reset Settings
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Information</Text>
        <View style={styles.infoCard}>
          <Text style={styles.appName}>SafeSpace</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            Real-time safety monitoring app to protect personal safety
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  sliderContainer: {
    paddingHorizontal: 16,
  },
  slider: {
    width: '100%',
    height: 40,
    marginTop: 8,
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    minWidth: 30,
    textAlign: 'right',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#1976D2',
    marginLeft: 12,
  },
  resetButton: {
    borderBottomWidth: 0,
  },
  resetButtonText: {
    color: '#F44336',
  },
  infoCard: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});

export default SettingsScreen;