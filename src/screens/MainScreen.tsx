import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SensorDashboard from '../components/SensorDashboard';
import GoogleMapsView from '../components/GoogleMapsView';
import { Incident, UserLocation } from '../types';

const MainScreen: React.FC = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [safetyStatus, setSafetyStatus] = useState<'safe' | 'warning' | 'danger'>('safe');
  const [currentLocation, setCurrentLocation] = useState('Melbourne CBD, Australia');
  const [showSensors, setShowSensors] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState({
    urgency: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    type: 'emergency' as 'theft' | 'assault' | 'fire' | 'accident' | 'suspicious' | 'emergency',
    details: '',
    location: '',
  });
  const [environmentalData, setEnvironmentalData] = useState({
    noiseLevel: 45,
    lightLevel: 80,
    batteryLevel: 85,
  });

  const [userLocation] = useState<UserLocation>({
    latitude: -37.8136,
    longitude: 144.9631,
    accuracy: 10,
  });

  const [incidents] = useState<Incident[]>([
    {
      id: '1',
      type: 'theft',
      location: { latitude: -37.8100, longitude: 144.9600 },
      urgency: 'medium',
      emoji: '🔓',
      title: 'Bike Theft Reported',
      description: 'Bicycle stolen from bike rack on Collins Street',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      reportedBy: 'Police Report',
      reportCount: 3,
    },
    {
      id: '2',
      type: 'assault',
      location: { latitude: -37.8150, longitude: 144.9650 },
      urgency: 'high',
      emoji: '⚠️',
      title: 'Assault Incident',
      description: 'Physical altercation reported near Flinders Station',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      reportedBy: 'Multiple Witnesses',
      reportCount: 7,
    },
    {
      id: '3',
      type: 'fire',
      location: { latitude: -37.8120, longitude: 144.9580 },
      urgency: 'critical',
      emoji: '🔥',
      title: 'Building Fire',
      description: 'Fire reported in office building on Queen Street',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      reportedBy: 'Fire Department',
      reportCount: 12,
    },
    {
      id: '4',
      type: 'accident',
      location: { latitude: -37.8080, longitude: 144.9620 },
      urgency: 'medium',
      emoji: '🚗',
      title: 'Traffic Accident',
      description: 'Minor collision on Bourke Street, traffic delays expected',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      reportedBy: 'Traffic Control',
      reportCount: 2,
    },
    {
      id: '5',
      type: 'suspicious',
      location: { latitude: -37.8160, longitude: 144.9610 },
      urgency: 'low',
      emoji: '👁️',
      title: 'Suspicious Activity',
      description: 'Unusual behavior reported in laneway behind Spencer Street',
      timestamp: new Date(Date.now() - 1000 * 60 * 90),
      reportedBy: 'Community Member',
      reportCount: 1,
    },
    {
      id: '6',
      type: 'emergency',
      location: { latitude: -37.8140, longitude: 144.9640 },
      urgency: 'critical',
      emoji: '🚨',
      title: 'Emergency Services',
      description: 'Multiple emergency vehicles responding to Federation Square',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      reportedBy: 'Emergency Services',
      reportCount: 15,
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setEnvironmentalData(prev => ({
        ...prev,
        noiseLevel: Math.floor(Math.random() * 100),
        lightLevel: Math.floor(Math.random() * 100),
        batteryLevel: Math.max(1, prev.batteryLevel - Math.random() * 0.1),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    if (!isMonitoring) {
      Alert.alert(
        'Monitoring Started',
        'Environmental monitoring has been started. Automatic alerts will be sent if unsafe conditions are detected.'
      );
    } else {
      Alert.alert('Monitoring Stopped', 'Environmental monitoring has been stopped.');
    }
  };

  const sendEmergencyAlert = () => {
    setShowEmergencyModal(true);
  };

  const submitEmergencyAlert = () => {
    if (!emergencyAlert.details.trim()) {
      Alert.alert('Required Field', 'Please provide incident details.');
      return;
    }

    const alertMessage = `Emergency Alert Sent!
    
Type: ${emergencyAlert.type.charAt(0).toUpperCase() + emergencyAlert.type.slice(1)}
Urgency: ${emergencyAlert.urgency.charAt(0).toUpperCase() + emergencyAlert.urgency.slice(1)}
Location: ${emergencyAlert.location || currentLocation}
Details: ${emergencyAlert.details}

Your emergency contacts have been notified.`;

    Alert.alert('Alert Sent', alertMessage, [
      {
        text: 'OK',
        onPress: () => {
          setShowEmergencyModal(false);
          setEmergencyAlert({
            urgency: 'medium',
            type: 'emergency',
            details: '',
            location: '',
          });
        }
      }
    ]);
  };

  const handleIncidentPress = useCallback((incident: Incident) => {
    Alert.alert(
      incident.title,
      `${incident.description}\n\nUrgency: ${incident.urgency.toUpperCase()}\nTime: ${incident.timestamp.toLocaleString()}`,
      [{ text: 'OK' }]
    );
  }, []);


  const getStatusColor = () => {
    switch (safetyStatus) {
      case 'safe': return '#1976D2';
      case 'warning': return '#FF9800';
      case 'danger': return '#F44336';
      default: return '#1976D2';
    }
  };

  const getStatusText = () => {
    switch (safetyStatus) {
      case 'safe': return 'Safe';
      case 'warning': return 'Warning';
      case 'danger': return 'Danger';
      default: return 'Safe';
    }
  };


  if (showSensors) {
    return (
      <View style={styles.container}>
        <View style={styles.sensorHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowSensors(false)}
          >
            <Ionicons name="arrow-back" size={24} color="#1976D2" />
            <Text style={styles.backButtonText}>Back to Dashboard</Text>
          </TouchableOpacity>
        </View>
        <SensorDashboard
          isMonitoring={isMonitoring}
          onToggleMonitoring={toggleMonitoring}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.statusCard, { borderLeftColor: getStatusColor() }]}>
        <View style={styles.statusHeader}>
          <Ionicons 
            name={safetyStatus === 'safe' ? 'shield-checkmark' : safetyStatus === 'warning' ? 'warning' : 'alert-circle'} 
            size={32} 
            color={getStatusColor()} 
          />
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>
        <Text style={styles.locationText}>📍 {currentLocation}</Text>
      </View>

      <TouchableOpacity style={styles.sensorPreviewCard} onPress={() => setShowSensors(true)}>
        <View style={styles.sensorPreviewHeader}>
          <Ionicons name="fitness" size={24} color="#1976D2" />
          <Text style={styles.sensorPreviewTitle}>Advanced Sensors</Text>
          <Ionicons name="arrow-forward" size={20} color="#666" />
        </View>
        <Text style={styles.sensorPreviewDescription}>
          AI-powered fall detection, stress monitoring, and audio recognition
        </Text>
        <View style={styles.sensorSummary}>
          <View style={styles.sensorIndicator}>
            <Ionicons name="phone-portrait" size={16} color="#1976D2" />
            <Text style={styles.sensorIndicatorText}>Accelerometer</Text>
          </View>
          <View style={styles.sensorIndicator}>
            <Ionicons name="heart" size={16} color="#E91E63" />
            <Text style={styles.sensorIndicatorText}>Heart Rate</Text>
          </View>
          <View style={styles.sensorIndicator}>
            <Ionicons name="ear" size={16} color="#FF9800" />
            <Text style={styles.sensorIndicatorText}>Audio AI</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.mapCard}>
        <View style={styles.mapHeader}>
          <Ionicons name="map" size={24} color="#1976D2" />
          <Text style={styles.mapTitle}>Safety Map - Melbourne CBD</Text>
        </View>
        <View style={styles.mapContainer}>
          <GoogleMapsView
            userLocation={userLocation}
            incidents={incidents}
            onIncidentPress={handleIncidentPress}
          />
        </View>
        <View style={styles.incidentSummary}>
          <Text style={styles.incidentCount}>
            {incidents.filter(i => i.urgency === 'critical' || i.urgency === 'high').length} high priority incidents nearby
          </Text>
        </View>
      </View>

      <View style={styles.controlCard}>
        <Text style={styles.cardTitle}>Environmental Monitoring</Text>
        <TouchableOpacity
          style={[
            styles.monitorButton,
            { backgroundColor: isMonitoring ? '#F44336' : '#1976D2' }
          ]}
          onPress={toggleMonitoring}
        >
          <Ionicons 
            name={isMonitoring ? 'stop-circle' : 'play-circle'} 
            size={24} 
            color="white" 
          />
          <Text style={styles.buttonText}>
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dataCard}>
        <Text style={styles.cardTitle}>Environmental Data</Text>
        
        <View style={styles.dataRow}>
          <View style={styles.dataItem}>
            <Ionicons name="volume-high" size={20} color="#666" />
            <Text style={styles.dataLabel}>Noise Level</Text>
            <Text style={styles.dataValue}>{environmentalData.noiseLevel} dB</Text>
          </View>
          
          <View style={styles.dataItem}>
            <Ionicons name="sunny" size={20} color="#666" />
            <Text style={styles.dataLabel}>Light Level</Text>
            <Text style={styles.dataValue}>{environmentalData.lightLevel}%</Text>
          </View>
        </View>
        
        <View style={styles.dataRow}>
          <View style={styles.dataItem}>
            <Ionicons name="battery-full" size={20} color="#666" />
            <Text style={styles.dataLabel}>Battery</Text>
            <Text style={styles.dataValue}>{Math.floor(environmentalData.batteryLevel)}%</Text>
          </View>
          
          <View style={styles.dataItem}>
            <Ionicons name="location" size={20} color="#666" />
            <Text style={styles.dataLabel}>GPS</Text>
            <Text style={styles.dataValue}>Active</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.emergencyButton}
        onPress={sendEmergencyAlert}
      >
        <Ionicons name="warning" size={32} color="white" />
        <Text style={styles.emergencyButtonText}>Send Emergency Alert</Text>
      </TouchableOpacity>

      <View style={styles.activityCard}>
        <Text style={styles.cardTitle}>Recent Activity</Text>
        <View style={styles.activityItem}>
          <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
          <Text style={styles.activityText}>15:30 - Safe environment detected</Text>
        </View>
        <View style={styles.activityItem}>
          <Ionicons name="information-circle" size={16} color="#2196F3" />
          <Text style={styles.activityText}>14:25 - Monitoring started</Text>
        </View>
        <View style={styles.activityItem}>
          <Ionicons name="warning" size={16} color="#FF9800" />
          <Text style={styles.activityText}>13:15 - Elevated noise level detected</Text>
        </View>
      </View>

      <Modal
        visible={showEmergencyModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEmergencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={32} color="#F44336" />
              <Text style={styles.modalTitle}>Emergency Alert</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowEmergencyModal(false)}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.sectionTitle}>Emergency Type</Text>
              <View style={styles.typeGrid}>
                {[
                  { type: 'emergency', icon: '🚨', label: 'General Emergency' },
                  { type: 'fire', icon: '🔥', label: 'Fire' },
                  { type: 'assault', icon: '⚠️', label: 'Assault' },
                  { type: 'theft', icon: '🔓', label: 'Theft' },
                  { type: 'accident', icon: '🚗', label: 'Accident' },
                  { type: 'suspicious', icon: '👁️', label: 'Suspicious Activity' },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.type}
                    style={[
                      styles.typeButton,
                      emergencyAlert.type === item.type && styles.typeButtonActive
                    ]}
                    onPress={() => setEmergencyAlert({...emergencyAlert, type: item.type as any})}
                  >
                    <Text style={styles.typeEmoji}>{item.icon}</Text>
                    <Text style={[
                      styles.typeLabel,
                      emergencyAlert.type === item.type && styles.typeLabelActive
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Urgency Level</Text>
              <View style={styles.urgencyRow}>
                {[
                  { level: 'low', color: '#1976D2', label: 'Low' },
                  { level: 'medium', color: '#FF9800', label: 'Medium' },
                  { level: 'high', color: '#F44336', label: 'High' },
                  { level: 'critical', color: '#800080', label: 'Critical' },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.level}
                    style={[
                      styles.urgencyButton,
                      { borderColor: item.color },
                      emergencyAlert.urgency === item.level && { backgroundColor: item.color }
                    ]}
                    onPress={() => setEmergencyAlert({...emergencyAlert, urgency: item.level as any})}
                  >
                    <Text style={[
                      styles.urgencyText,
                      { color: emergencyAlert.urgency === item.level ? 'white' : item.color }
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Location (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder={currentLocation}
                value={emergencyAlert.location}
                onChangeText={(text) => setEmergencyAlert({...emergencyAlert, location: text})}
                multiline={false}
              />

              <Text style={styles.sectionTitle}>Details *</Text>
              <TextInput
                style={[styles.textInput, styles.textInputMultiline]}
                placeholder="Describe the emergency situation..."
                value={emergencyAlert.details}
                onChangeText={(text) => setEmergencyAlert({...emergencyAlert, details: text})}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowEmergencyModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.sendButton}
                onPress={submitEmergencyAlert}
              >
                <Ionicons name="send" size={20} color="white" />
                <Text style={styles.sendButtonText}>Send Alert</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    padding: 16,
  },
  sensorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 16,
  },
  mapCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D47A1',
    marginLeft: 12,
  },
  mapContainer: {
    height: 400,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#1976D2',
    fontSize: 16,
    marginLeft: 8,
  },
  sensorPreviewCard: {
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
  sensorPreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sensorPreviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D47A1',
    flex: 1,
    marginLeft: 12,
  },
  sensorPreviewDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  sensorSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sensorIndicator: {
    alignItems: 'center',
    flex: 1,
  },
  sensorIndicatorText: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  incidentSummary: {
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  incidentCount: {
    fontSize: 12,
    color: '#E65100',
    fontWeight: '500',
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
  },
  controlCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  monitorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  dataCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dataItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  dataLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  dataValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  emergencyButton: {
    backgroundColor: '#F44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  activityText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginLeft: 12,
  },
  closeButton: {
    padding: 8,
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 16,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  typeButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#1976D2',
  },
  typeEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  typeLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  typeLabelActive: {
    color: '#1976D2',
    fontWeight: 'bold',
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  urgencyButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  textInputMultiline: {
    height: 100,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  sendButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#F44336',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default MainScreen;