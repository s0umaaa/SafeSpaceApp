import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SensorData, AccelerometerData, AudioPatternData, HeartRateData } from '../types';

interface SensorDashboardProps {
  isMonitoring: boolean;
  onToggleMonitoring: () => void;
}

const { width } = Dimensions.get('window');

const SensorDashboard: React.FC<SensorDashboardProps> = ({ isMonitoring, onToggleMonitoring }) => {
  const [sensorData, setSensorData] = useState<SensorData>({
    accelerometer: {
      x: 0.1,
      y: 0.2,
      z: 9.8,
      magnitude: 9.82,
      timestamp: new Date(),
    },
    audioPattern: null,
    heartRate: {
      bpm: 72,
      variability: 45,
      stressLevel: 'low',
      timestamp: new Date(),
    },
    isMonitoring: false,
  });

  const [alertHistory, setAlertHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      const x = (Math.random() - 0.5) * 4;
      const y = (Math.random() - 0.5) * 4;
      const z = 9.8 + (Math.random() - 0.5) * 2;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      
      const baseBpm = 70 + (Math.random() - 0.5) * 20;
      const stressVariations = Math.random() * 100;
      let stressLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
      
      if (stressVariations > 80) stressLevel = 'critical';
      else if (stressVariations > 60) stressLevel = 'high';
      else if (stressVariations > 40) stressLevel = 'medium';

      
      let audioPattern: AudioPatternData | null = null;
      const audioChance = Math.random();
      if (audioChance > 0.95) {
        const patterns = ['scream', 'brake_sound', 'glass_break', 'alarm'] as const;
        audioPattern = {
          type: patterns[Math.floor(Math.random() * patterns.length)],
          confidence: 0.7 + Math.random() * 0.3,
          volume: 50 + Math.random() * 50,
          timestamp: new Date(),
        };
      }

      setSensorData({
        accelerometer: { x, y, z, magnitude, timestamp: new Date() },
        audioPattern,
        heartRate: {
          bpm: Math.round(baseBpm),
          variability: Math.round(stressVariations),
          stressLevel,
          timestamp: new Date(),
        },
        isMonitoring: true,
      });

      
      checkEmergencyConditions(magnitude, stressLevel, audioPattern);
    }, 1000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const checkEmergencyConditions = (
    magnitude: number,
    stressLevel: string,
    audioPattern: AudioPatternData | null
  ) => {
    const alerts: string[] = [];

    
    if (magnitude > 15) {
      alerts.push('🔴 FALL DETECTED - Sudden impact detected!');
    }

    
    if (magnitude > 12 && magnitude < 15) {
      alerts.push('🟠 VIOLENCE PATTERN - Unusual movement detected');
    }

    
    if (stressLevel === 'critical') {
      alerts.push('🔴 HIGH STRESS - Heart rate indicates extreme stress');
    } else if (stressLevel === 'high') {
      alerts.push('🟠 ELEVATED STRESS - Heart rate indicates stress');
    }

    
    if (audioPattern) {
      switch (audioPattern.type) {
        case 'scream':
          alerts.push('🔴 SCREAM DETECTED - Human distress sound detected');
          break;
        case 'brake_sound':
          alerts.push('🟡 BRAKE SOUND - Vehicle emergency braking detected');
          break;
        case 'glass_break':
          alerts.push('🟠 GLASS BREAK - Breaking glass sound detected');
          break;
        case 'alarm':
          alerts.push('🔴 ALARM DETECTED - Emergency alarm sound detected');
          break;
      }
    }

    if (alerts.length > 0) {
      setAlertHistory(prev => [...alerts, ...prev].slice(0, 10));
      
      
      const criticalAlert = alerts.find(alert => alert.includes('🔴'));
      if (criticalAlert) {
        Alert.alert('EMERGENCY DETECTED', criticalAlert.split(' - ')[1]);
      }
    }
  };

  const getStressColor = (level: string) => {
    switch (level) {
      case 'low': return '#1976D2';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#800080';
      default: return '#666';
    }
  };

  const getMovementStatus = (magnitude: number) => {
    if (magnitude < 9) return { status: 'Still', color: '#1976D2' };
    if (magnitude < 11) return { status: 'Walking', color: '#2196F3' };
    if (magnitude < 13) return { status: 'Active', color: '#FF9800' };
    return { status: 'High Movement', color: '#F44336' };
  };

  const movementStatus = getMovementStatus(sensorData.accelerometer.magnitude);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Advanced Sensor Monitoring</Text>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            { backgroundColor: isMonitoring ? '#F44336' : '#1976D2' }
          ]}
          onPress={onToggleMonitoring}
        >
          <Ionicons 
            name={isMonitoring ? 'stop-circle' : 'play-circle'} 
            size={20} 
            color="white" 
          />
          <Text style={styles.toggleButtonText}>
            {isMonitoring ? 'Stop' : 'Start'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.sensorCard}>
          <View style={styles.sensorHeader}>
            <Ionicons name="phone-portrait" size={24} color="#1976D2" />
            <Text style={styles.sensorTitle}>Accelerometer - Fall/Violence Detection</Text>
          </View>
          
          <View style={styles.dataGrid}>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>X-Axis</Text>
              <Text style={styles.dataValue}>{sensorData.accelerometer.x.toFixed(2)} m/s²</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Y-Axis</Text>
              <Text style={styles.dataValue}>{sensorData.accelerometer.y.toFixed(2)} m/s²</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Z-Axis</Text>
              <Text style={styles.dataValue}>{sensorData.accelerometer.z.toFixed(2)} m/s²</Text>
            </View>
            <View style={styles.dataItem}>
              <Text style={styles.dataLabel}>Magnitude</Text>
              <Text style={[styles.dataValue, { color: movementStatus.color }]}>
                {sensorData.accelerometer.magnitude.toFixed(2)} m/s²
              </Text>
            </View>
          </View>

          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: movementStatus.color }]} />
            <Text style={styles.statusText}>{movementStatus.status}</Text>
          </View>
        </View>

        <View style={styles.sensorCard}>
          <View style={styles.sensorHeader}>
            <Ionicons name="heart" size={24} color="#E91E63" />
            <Text style={styles.sensorTitle}>Heart Rate - Stress Detection</Text>
          </View>
          
          <View style={styles.heartRateContainer}>
            <View style={styles.heartRateMain}>
              <Text style={styles.heartRateValue}>{sensorData.heartRate.bpm}</Text>
              <Text style={styles.heartRateUnit}>BPM</Text>
            </View>
            <View style={styles.heartRateStats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Variability</Text>
                <Text style={styles.statValue}>{sensorData.heartRate.variability}%</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Stress Level</Text>
                <Text style={[styles.statValue, { color: getStressColor(sensorData.heartRate.stressLevel) }]}>
                  {sensorData.heartRate.stressLevel.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.stressBar, { backgroundColor: '#E3F2FD' }]}>
            <View 
              style={[
                styles.stressBarFill,
                { 
                  width: `${Math.min(sensorData.heartRate.variability, 100)}%`,
                  backgroundColor: getStressColor(sensorData.heartRate.stressLevel)
                }
              ]} 
            />
          </View>
        </View>

        <View style={styles.sensorCard}>
          <View style={styles.sensorHeader}>
            <Ionicons name="volume-high" size={24} color="#FF9800" />
            <Text style={styles.sensorTitle}>Audio Pattern Recognition</Text>
          </View>
          
          {sensorData.audioPattern ? (
            <View style={styles.audioAlert}>
              <View style={styles.audioAlertHeader}>
                <Ionicons name="warning" size={20} color="#F44336" />
                <Text style={styles.audioAlertTitle}>
                  {sensorData.audioPattern.type.replace('_', ' ').toUpperCase()} DETECTED
                </Text>
              </View>
              <View style={styles.audioDetails}>
                <Text style={styles.audioDetail}>
                  Confidence: {Math.round(sensorData.audioPattern.confidence * 100)}%
                </Text>
                <Text style={styles.audioDetail}>
                  Volume: {Math.round(sensorData.audioPattern.volume)}dB
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.audioIdle}>
              <Ionicons name="ear" size={32} color="#90A4AE" />
              <Text style={styles.audioIdleText}>Listening for emergency sounds...</Text>
              <Text style={styles.audioIdleSubtext}>
                Monitoring: screams, brake sounds, glass breaking, alarms
              </Text>
            </View>
          )}
        </View>

        {alertHistory.length > 0 && (
          <View style={styles.sensorCard}>
            <View style={styles.sensorHeader}>
              <Ionicons name="notifications" size={24} color="#F44336" />
              <Text style={styles.sensorTitle}>Recent Sensor Alerts</Text>
            </View>
            
            {alertHistory.slice(0, 5).map((alert, index) => (
              <View key={index} style={styles.alertItem}>
                <Text style={styles.alertText}>{alert}</Text>
                <Text style={styles.alertTime}>
                  {new Date().toLocaleTimeString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0D47A1',
    flex: 1,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  toggleButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  sensorCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#1976D2',
  },
  sensorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sensorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0D47A1',
    marginLeft: 12,
    flex: 1,
  },
  dataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dataItem: {
    width: '48%',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  dataLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  dataValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0D47A1',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0D47A1',
  },
  heartRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  heartRateMain: {
    alignItems: 'center',
    marginRight: 24,
  },
  heartRateValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  heartRateUnit: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  heartRateStats: {
    flex: 1,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  stressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  stressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  audioAlert: {
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  audioAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  audioAlertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C62828',
    marginLeft: 8,
  },
  audioDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  audioDetail: {
    fontSize: 12,
    color: '#666',
  },
  audioIdle: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  audioIdleText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    fontWeight: '500',
  },
  audioIdleSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
  alertItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  alertText: {
    fontSize: 12,
    flex: 1,
    marginRight: 8,
    color: '#333',
  },
  alertTime: {
    fontSize: 10,
    color: '#999',
  },
});

export default SensorDashboard;