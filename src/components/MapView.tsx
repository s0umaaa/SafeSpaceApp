import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Incident, UserLocation } from '../types';
import Constants from 'expo-constants';

interface GoogleMapsViewProps {
  userLocation: UserLocation;
  incidents: Incident[];
  onIncidentPress: (incident: Incident) => void;
}

const GoogleMapsView: React.FC<GoogleMapsViewProps> = ({
  userLocation,
  incidents,
  onIncidentPress,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const markersRef = useRef<any[]>([]);
  const heatmapRef = useRef<any>(null);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (typeof window === 'undefined') return;

      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }

      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 
               (Constants.expoConfig as any)?.extra?.googleMapsApiKey;
      
      console.log('🔍 API Key Sources:', {
        expo_public: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ? 'FOUND' : 'MISSING',
        constants: (Constants.expoConfig as any)?.extra?.googleMapsApiKey ? 'FOUND' : 'MISSING',
        final: apiKey ? `${apiKey.substring(0, 10)}...` : 'UNDEFINED'
      });

      if (!apiKey) {
        console.error('❌ No Google Maps API key found!');
        setError('No Google Maps API key configured');
        setApiStatus('error');
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,visualization&language=en&region=US`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        console.log('✅ Google Maps API loaded successfully');
        setApiStatus('success');
        setTimeout(initializeMap, 100);
      };

      script.onerror = (err) => {
        console.error('❌ Failed to load Google Maps API:', err, 'URL:', script.src);
        setError(`Failed to load Google Maps API: ${err}`);
        setApiStatus('error');
      };

      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current || !window.google) return;

      console.log('🗺️ Initializing map (one-time)');
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: {
          lat: userLocation.latitude,
          lng: userLocation.longitude,
        },
        zoom: 14,
        mapTypeId: 'roadmap',
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      setMap(mapInstance);
      setIsLoaded(true);
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (!map || !window.google) return;

    console.log('🔄 Updating markers:', { incidents: incidents.length });

    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    
    if (heatmapRef.current) {
      heatmapRef.current.setMap(null);
    }

    const userMarker = new window.google.maps.Marker({
      position: {
        lat: userLocation.latitude,
        lng: userLocation.longitude,
      },
      map: map,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: '#1976D2',
        fillOpacity: 1,
        strokeColor: 'white',
        strokeWeight: 2,
      },
    });
    markersRef.current.push(userMarker);

    incidents.forEach((incident) => {
      const marker = new window.google.maps.Marker({
        position: {
          lat: incident.location.latitude,
          lng: incident.location.longitude,
        },
        map: map,
        title: incident.title,
        icon: createSnapchatPin(incident.emoji, getUrgencyColor(incident.urgency)),
      });

      const timeAgo = getTimeAgo(incident.timestamp);
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="font-family: Arial, sans-serif; max-width: 250px; padding: 8px;">
            <div style="display: flex; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 18px; margin-right: 8px;">${incident.emoji}</span>
              <strong style="color: ${getUrgencyColor(incident.urgency)}; font-size: 14px;">${incident.title}</strong>
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 6px;">
              <strong>When:</strong> ${timeAgo}
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 6px;">
              <strong>Reports:</strong> ${incident.reportCount || 1} ${incident.reportCount === 1 ? 'report' : 'reports'}
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 6px;">
              <strong>Source:</strong> ${incident.reportedBy || 'Unknown'}
            </div>
            <div style="font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 6px; margin-top: 6px;">
              Click for more details
            </div>
          </div>
        `
      });

      marker.addListener('mouseover', () => {
        infoWindow.open(map, marker);
      });

      marker.addListener('mouseout', () => {
        infoWindow.close();
      });

      marker.addListener('click', () => {
        onIncidentPress(incident);
      });

      markersRef.current.push(marker);
    });

    if (showHeatmap && window.google && window.google.maps.visualization) {
      const heatmapData = [];
      
      incidents.forEach((incident) => {
        const weight = getHeatmapWeight(incident.urgency);
        heatmapData.push(
          new window.google.maps.LatLng(
            incident.location.latitude,
            incident.location.longitude
          )
        );
        for (let i = 0; i < weight; i++) {
          heatmapData.push(
            new window.google.maps.LatLng(
              incident.location.latitude + (Math.random() - 0.5) * 0.001,
              incident.location.longitude + (Math.random() - 0.5) * 0.001
            )
          );
        }
      });

      const dummyHeatPoints = [
        { lat: -37.8136, lng: 144.9631, weight: 8 },
        { lat: -37.8180, lng: 144.9685, weight: 5 },
        { lat: -37.8083, lng: 144.9648, weight: 6 },
        { lat: -37.8162, lng: 144.9550, weight: 4 },
        { lat: -37.8040, lng: 144.9560, weight: 3 },
        { lat: -37.8200, lng: 144.9750, weight: 7 },
      ];

      dummyHeatPoints.forEach(point => {
        for (let i = 0; i < point.weight; i++) {
          heatmapData.push(
            new window.google.maps.LatLng(
              point.lat + (Math.random() - 0.5) * 0.002,
              point.lng + (Math.random() - 0.5) * 0.002
            )
          );
        }
      });

      const heatmap = new window.google.maps.visualization.HeatmapLayer({
        data: heatmapData,
        map: map,
        radius: 50,
        opacity: 0.7,
        gradient: [
          'rgba(0, 255, 255, 0)',
          'rgba(0, 255, 255, 1)',
          'rgba(0, 191, 255, 1)',
          'rgba(0, 127, 255, 1)',
          'rgba(0, 63, 255, 1)',
          'rgba(0, 0, 255, 1)',
          'rgba(0, 0, 223, 1)',
          'rgba(0, 0, 191, 1)',
          'rgba(0, 0, 159, 1)',
          'rgba(0, 0, 127, 1)',
          'rgba(63, 0, 91, 1)',
          'rgba(127, 0, 63, 1)',
          'rgba(191, 0, 31, 1)',
          'rgba(255, 0, 0, 1)'
        ]
      });

      heatmapRef.current = heatmap;
    }
  }, [map, userLocation, incidents, onIncidentPress, showHeatmap]);

  const getHeatmapWeight = (urgency: Incident['urgency']) => {
    switch (urgency) {
      case 'low': return 2;
      case 'medium': return 4;
      case 'high': return 6;
      case 'critical': return 8;
      default: return 2;
    }
  };

  const getUrgencyColor = (urgency: Incident['urgency']) => {
    switch (urgency) {
      case 'low': return '#1976D2';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#800080';
      default: return '#666';
    }
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - timestamp.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes === 1) return '1 minute ago';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const createSnapchatPin = (emoji: string, color: string) => {
    const svg = `
      <svg width="48" height="64" viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <dropShadow dx="0" dy="3" stdDeviation="4" flood-color="black" flood-opacity="0.25"/>
          </filter>
        </defs>
        
        <path d="M24 40 L20 52 L28 52 Z" fill="${color}" filter="url(#shadow)"/>
        
        <circle cx="24" cy="24" r="20" fill="white" stroke="${color}" stroke-width="3" filter="url(#shadow)"/>
        
        <circle cx="24" cy="24" r="16" fill="${color}" opacity="0.9"/>
        
        <text x="24" y="30" text-anchor="middle" font-size="16" font-family="Arial, sans-serif">${emoji}</text>
        
        <circle cx="24" cy="24" r="16" fill="url(#highlight)" opacity="0.3"/>
        
        <defs>
          <radialGradient id="highlight" cx="0.3" cy="0.3" r="0.7">
            <stop offset="0%" style="stop-color:white;stop-opacity:0.8" />
            <stop offset="100%" style="stop-color:white;stop-opacity:0" />
          </radialGradient>
        </defs>
      </svg>
    `;
    
    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      scaledSize: new window.google.maps.Size(48, 64),
      anchor: new window.google.maps.Point(24, 52),
    };
  };

  if (apiStatus === 'loading') {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingTitle}>🗺️ Loading Google Maps...</Text>
        <Text style={styles.loadingText}>Connecting to Google Maps API</Text>
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>📍 Melbourne CBD</Text>
          <Text style={styles.infoText}>{incidents.length} incidents nearby</Text>
        </View>
      </View>
    );
  }

  if (apiStatus === 'error' || error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>❌ Google Maps Error</Text>
        <Text style={styles.errorText}>
          {error || 'Failed to load Google Maps API'}
        </Text>
        <Text style={styles.errorSubtext}>
          Check API key and network connection
        </Text>
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>📍 Melbourne CBD</Text>
          <Text style={styles.infoText}>{incidents.length} incidents nearby</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <div 
        ref={mapRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          borderRadius: '12px',
          overflow: 'hidden'
        }} 
      />
      
      <View style={styles.legend}>
        <View style={styles.legendHeader}>
          <Text style={styles.legendTitle}>Urgency</Text>
          <TouchableOpacity 
            style={[styles.heatmapToggle, { backgroundColor: showHeatmap ? '#1976D2' : '#ccc' }]}
            onPress={() => setShowHeatmap(!showHeatmap)}
          >
            <Text style={[styles.heatmapToggleText, { color: showHeatmap ? 'white' : '#666' }]}>
              Heat
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.legendItems}>
          {[
            { level: 'low' as const, label: 'Low' },
            { level: 'medium' as const, label: 'Med' },
            { level: 'high' as const, label: 'High' },
            { level: 'critical' as const, label: 'Crit' },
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff5f5',
    padding: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  errorSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  legend: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  legendTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  heatmapToggle: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  heatmapToggleText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  legendItems: {
    flexDirection: 'row',
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 2,
  },
  legendLabel: {
    fontSize: 8,
    color: '#666',
  },
});

export default GoogleMapsView;