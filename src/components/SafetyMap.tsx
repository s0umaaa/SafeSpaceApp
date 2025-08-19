import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Incident, UserLocation } from '../types';
import GoogleMapsView from './GoogleMapsView';

interface SafetyMapProps {
  userLocation: UserLocation;
  incidents: Incident[];
  onIncidentPress: (incident: Incident) => void;
}

const { width } = Dimensions.get('window');

const SafetyMap: React.FC<SafetyMapProps> = ({ userLocation, incidents, onIncidentPress }) => {
  const [useGoogleMaps, setUseGoogleMaps] = useState(Platform.OS !== 'web');
  const getUrgencyColor = (urgency: Incident['urgency']) => {
    switch (urgency) {
      case 'low': return '#1976D2';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#800080';
      default: return '#666';
    }
  };

  const getUrgencyBorderColor = (urgency: Incident['urgency']) => {
    switch (urgency) {
      case 'low': return '#2E7D32';
      case 'medium': return '#E65100';
      case 'high': return '#C62828';
      case 'critical': return '#4A148C';
      default: return '#444';
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const mapWidth = width - 32;
  const mapHeight = 300;
  
  const mapBounds = {
    north: -37.8000,
    south: -37.8300,
    east: 144.9800,
    west: 144.9400,
  };

  const getPositionOnMap = (lat: number, lng: number) => {
    const x = ((lng - mapBounds.west) / (mapBounds.east - mapBounds.west)) * mapWidth;
    const y = ((mapBounds.north - lat) / (mapBounds.north - mapBounds.south)) * mapHeight;
    return { x: Math.max(0, Math.min(mapWidth - 30, x)), y: Math.max(0, Math.min(mapHeight - 30, y)) };
  };

  const userPosition = getPositionOnMap(userLocation.latitude, userLocation.longitude);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Safety Map</Text>
          <Text style={styles.subtitle}>Your location and nearby incidents</Text>
        </View>
        <TouchableOpacity
          style={styles.mapToggle}
          onPress={() => setUseGoogleMaps(!useGoogleMaps)}
        >
          <Ionicons 
            name={useGoogleMaps ? "map" : "grid"} 
            size={20} 
            color="#1976D2" 
          />
          <Text style={styles.toggleText}>
            {useGoogleMaps ? 'Google Maps' : 'Simple Map'}
          </Text>
        </TouchableOpacity>
      </View>

      {useGoogleMaps ? (
        <View style={styles.googleMapContainer}>
          <GoogleMapsView
            userLocation={userLocation}
            incidents={incidents}
            onIncidentPress={onIncidentPress}
          />
        </View>
      ) : (
        <View>
      
      <View style={styles.mapContainer}>
        <View style={[styles.map, { width: mapWidth, height: mapHeight }]}>
          <View style={[styles.street, {
            left: mapWidth * 0.2,
            top: 0,
            height: mapHeight,
            width: 2,
          }]} />
          <View style={[styles.street, {
            left: mapWidth * 0.4,
            top: 0,
            height: mapHeight,
            width: 2,
          }]} />
          <View style={[styles.street, {
            left: mapWidth * 0.6,
            top: 0,
            height: mapHeight,
            width: 2,
          }]} />
          <View style={[styles.street, {
            left: mapWidth * 0.8,
            top: 0,
            height: mapHeight,
            width: 2,
          }]} />
          <View style={[styles.street, {
            left: 0,
            top: mapHeight * 0.25,
            width: mapWidth,
            height: 2,
          }]} />
          <View style={[styles.street, {
            left: 0,
            top: mapHeight * 0.45,
            width: mapWidth,
            height: 2,
          }]} />
          <View style={[styles.street, {
            left: 0,
            top: mapHeight * 0.65,
            width: mapWidth,
            height: 2,
          }]} />
          <View style={[styles.street, {
            left: 0,
            top: mapHeight * 0.85,
            width: mapWidth,
            height: 2,
          }]} />
          <View style={[styles.streetLabel, {
            left: mapWidth * 0.05,
            top: mapHeight * 0.2,
          }]}>
            <Text style={styles.streetLabelText}>Collins St</Text>
          </View>
          
          <View style={[styles.streetLabel, {
            left: mapWidth * 0.05,
            top: mapHeight * 0.4,
          }]}>
            <Text style={styles.streetLabelText}>Bourke St</Text>
          </View>

          <View style={[styles.streetLabel, {
            left: mapWidth * 0.05,
            top: mapHeight * 0.6,
          }]}>
            <Text style={styles.streetLabelText}>Little Collins</Text>
          </View>

          <View style={[styles.streetLabel, {
            left: mapWidth * 0.05,
            top: mapHeight * 0.8,
          }]}>
            <Text style={styles.streetLabelText}>Flinders St</Text>
          </View>
          <View style={[styles.streetLabel, {
            left: mapWidth * 0.15,
            top: mapHeight * 0.05,
          }]}>
            <Text style={styles.streetLabelText}>Queen St</Text>
          </View>

          <View style={[styles.streetLabel, {
            left: mapWidth * 0.35,
            top: mapHeight * 0.05,
          }]}>
            <Text style={styles.streetLabelText}>Elizabeth St</Text>
          </View>

          <View style={[styles.streetLabel, {
            left: mapWidth * 0.55,
            top: mapHeight * 0.05,
          }]}>
            <Text style={styles.streetLabelText}>Swanston St</Text>
          </View>
          <View style={[styles.landmark, {
            left: mapWidth * 0.5 - 25,
            top: mapHeight * 0.7 - 10,
          }]}>
            <Text style={styles.landmarkText}>🚂 Flinders St Station</Text>
          </View>

          <View style={[styles.landmark, {
            left: mapWidth * 0.6 - 20,
            top: mapHeight * 0.5 - 10,
          }]}>
            <Text style={styles.landmarkText}>🏛️ Federation Square</Text>
          </View>
          <View
            style={[
              styles.userMarker,
              {
                left: userPosition.x - 15,
                top: userPosition.y - 15,
              },
            ]}
          >
            <View style={styles.userDot}>
              <Ionicons name="person" size={16} color="white" />
            </View>
            <View style={styles.userPulse} />
          </View>
          {incidents.map((incident) => {
            const position = getPositionOnMap(incident.location.latitude, incident.location.longitude);
            return (
              <TouchableOpacity
                key={incident.id}
                style={[
                  styles.simpleMapPinContainer,
                  {
                    left: position.x - 15,
                    top: position.y - 30,
                  },
                ]}
                onPress={() => onIncidentPress(incident)}
              >
                <View style={[
                  styles.simpleMapPin,
                  { backgroundColor: getUrgencyColor(incident.urgency) }
                ]}>
                  <Text style={styles.simpleMapEmoji}>{incident.emoji}</Text>
                </View>
                <View style={[
                  styles.simpleMapPinStem,
                  { borderTopColor: getUrgencyColor(incident.urgency) }
                ]} />
                <View style={styles.simpleMapPinShadow} />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Urgency Levels</Text>
        <View style={styles.legendItems}>
          {[
            { level: 'low' as const, label: 'Low' },
            { level: 'medium' as const, label: 'Medium' },
            { level: 'high' as const, label: 'High' },
            { level: 'critical' as const, label: 'Critical' },
          ].map((item) => (
            <View key={item.level} style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: getUrgencyColor(item.level) },
                ]}
              />
              <Text style={styles.legendLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.incidentsList}>
        <Text style={styles.incidentsTitle}>Nearby Incidents</Text>
        {incidents
          .sort((a, b) => 
            calculateDistance(
              userLocation.latitude, userLocation.longitude,
              a.location.latitude, a.location.longitude
            ) - calculateDistance(
              userLocation.latitude, userLocation.longitude,
              b.location.latitude, b.location.longitude
            )
          )
          .slice(0, 5)
          .map((incident) => {
            const distance = calculateDistance(
              userLocation.latitude, userLocation.longitude,
              incident.location.latitude, incident.location.longitude
            );
            return (
              <TouchableOpacity
                key={incident.id}
                style={styles.incidentItem}
                onPress={() => onIncidentPress(incident)}
              >
                <View
                  style={[
                    styles.incidentIcon,
                    { backgroundColor: getUrgencyColor(incident.urgency) },
                  ]}
                >
                  <Text style={styles.incidentItemEmoji}>{incident.emoji}</Text>
                </View>
                <View style={styles.incidentDetails}>
                  <Text style={styles.incidentTitle}>{incident.title}</Text>
                  <Text style={styles.incidentDistance}>
                    {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`} away
                  </Text>
                  <Text style={styles.incidentTime}>{formatTime(incident.timestamp)}</Text>
                </View>
                <View style={styles.incidentUrgency}>
                  <Text
                    style={[
                      styles.urgencyText,
                      { color: getUrgencyColor(incident.urgency) },
                    ]}
                  >
                    {incident.urgency.toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
      </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mapToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toggleText: {
    fontSize: 12,
    color: '#1976D2',
    marginLeft: 4,
    fontWeight: '500',
  },
  googleMapContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  mapContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  map: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  street: {
    position: 'absolute',
    backgroundColor: '#ccc',
  },
  streetLabel: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  streetLabelText: {
    fontSize: 8,
    color: '#333',
    fontWeight: '500',
  },
  landmark: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  landmarkText: {
    fontSize: 9,
    color: '#333',
    fontWeight: 'bold',
  },
  userMarker: {
    position: 'absolute',
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1976D2',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  userPulse: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1976D2',
    opacity: 0.3,
    zIndex: 1,
  },
  simpleMapPinContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  simpleMapPin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  simpleMapEmoji: {
    fontSize: 12,
    textAlign: 'center',
  },
  simpleMapPinStem: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  simpleMapPinShadow: {
    width: 10,
    height: 3,
    borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,0.2)',
    marginTop: 1,
  },
  legend: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  legendItems: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendLabel: {
    fontSize: 10,
    color: '#666',
  },
  incidentsList: {
    flex: 1,
  },
  incidentsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  incidentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  incidentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  incidentItemEmoji: {
    fontSize: 18,
  },
  incidentDetails: {
    flex: 1,
  },
  incidentTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  incidentDistance: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  incidentTime: {
    fontSize: 10,
    color: '#999',
  },
  incidentUrgency: {
    alignItems: 'flex-end',
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default SafetyMap;