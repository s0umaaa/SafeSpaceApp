import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafetyAlert, UserLocation } from '../types';

const AlertHistoryScreen: React.FC = () => {
  const userLocation: UserLocation = {
    latitude: -37.8136,
    longitude: 144.9631,
    accuracy: 10,
  };

  const [alerts, setAlerts] = useState<SafetyAlert[]>([
    {
      id: '1',
      timestamp: new Date('2024-01-15T14:30:00'),
      type: 'high_noise',
      location: { latitude: -37.8136, longitude: 144.9631 },
      description: 'Noise level exceeded 85dB in my location',
      resolved: true,
      reportedBy: 'You',
      isOwnAlert: true,
    },
    {
      id: '2',
      timestamp: new Date('2024-01-15T12:15:00'),
      type: 'low_light',
      location: { latitude: -37.8136, longitude: 144.9631 },
      description: 'Light level dropped below 20%',
      resolved: true,
      reportedBy: 'You',
      isOwnAlert: true,
    },
    {
      id: '3',
      timestamp: new Date('2024-01-15T10:45:00'),
      type: 'location_change',
      location: { latitude: -37.8136, longitude: 144.9631 },
      description: 'Unexpected location change detected',
      resolved: false,
      reportedBy: 'You',
      isOwnAlert: true,
    },
    {
      id: '4',
      timestamp: new Date('2024-01-15T16:20:00'),
      type: 'manual',
      location: { latitude: -37.8100, longitude: 144.9600 },
      description: 'Feeling unsafe in Collins Street area',
      resolved: false,
      reportedBy: 'Sarah M.',
      isOwnAlert: false,
    },
    {
      id: '5',
      timestamp: new Date('2024-01-15T15:10:00'),
      type: 'high_noise',
      location: { latitude: -37.8150, longitude: 144.9650 },
      description: 'Very loud construction noise near Flinders Station',
      resolved: true,
      reportedBy: 'Mike J.',
      isOwnAlert: false,
    },
    {
      id: '6',
      timestamp: new Date('2024-01-15T13:45:00'),
      type: 'manual',
      location: { latitude: -37.8080, longitude: 144.9620 },
      description: 'Suspicious individual following people on Bourke Street',
      resolved: false,
      reportedBy: 'Emily R.',
      isOwnAlert: false,
    },
    {
      id: '7',
      timestamp: new Date('2024-01-15T11:30:00'),
      type: 'location_change',
      location: { latitude: -37.8160, longitude: 144.9610 },
      description: 'Device moved unexpectedly - possible theft',
      resolved: true,
      reportedBy: 'Alex K.',
      isOwnAlert: false,
    },
    {
      id: '8',
      timestamp: new Date('2024-01-14T18:20:00'),
      type: 'low_light',
      location: { latitude: -37.8200, longitude: 144.9580 },
      description: 'Poor lighting in laneway behind Queen Street',
      resolved: false,
      reportedBy: 'Jessica L.',
      isOwnAlert: false,
    },
  ]);

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'own' | 'others' | 'unresolved'>('all');
  const [distanceFilter, setDistanceFilter] = useState<number>(5); // km
  const [showDistanceFilter, setShowDistanceFilter] = useState(false);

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

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Refresh Complete', 'Latest alert history has been retrieved.');
    }, 1000);
  };

  const getAlertIcon = (type: SafetyAlert['type']) => {
    switch (type) {
      case 'high_noise': return 'volume-high';
      case 'low_light': return 'moon';
      case 'location_change': return 'location';
      case 'manual': return 'hand-left';
      default: return 'alert-circle';
    }
  };

  const getAlertColor = (type: SafetyAlert['type'], resolved: boolean) => {
    if (resolved) return '#4CAF50';
    
    switch (type) {
      case 'high_noise': return '#FF9800';
      case 'low_light': return '#9C27B0';
      case 'location_change': return '#F44336';
      case 'manual': return '#2196F3';
      default: return '#666';
    }
  };

  const getTypeText = (type: SafetyAlert['type']) => {
    switch (type) {
      case 'high_noise': return 'High Noise';
      case 'low_light': return 'Low Light';
      case 'location_change': return 'Location Change';
      case 'manual': return 'Manual Alert';
      default: return 'Other';
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString('en-AU', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  const toggleResolveStatus = (alertId: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId
          ? { ...alert, resolved: !alert.resolved }
          : alert
      )
    );
  };

  const deleteAlert = (alertId: string) => {
    Alert.alert(
      'Delete Alert',
      'Are you sure you want to delete this alert record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setAlerts(prev => prev.filter(alert => alert.id !== alertId));
          },
        },
      ]
    );
  };

  const showAlertDetails = (alert: SafetyAlert) => {
    const distance = calculateDistance(
      userLocation.latitude, userLocation.longitude,
      alert.location.latitude, alert.location.longitude
    );
    
    Alert.alert(
      'Alert Details',
      `Type: ${getTypeText(alert.type)}\nTime: ${alert.timestamp.toLocaleString()}\nReported by: ${alert.reportedBy}\nDistance: ${distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`} away\nLocation: ${alert.location.latitude.toFixed(4)}, ${alert.location.longitude.toFixed(4)}\nDescription: ${alert.description}\nStatus: ${alert.resolved ? 'Resolved' : 'Unresolved'}`
    );
  };

  const getFilteredAlerts = () => {
    let filtered = alerts;

    // Filter by type
    switch (filter) {
      case 'own':
        filtered = filtered.filter(alert => alert.isOwnAlert);
        break;
      case 'others':
        filtered = filtered.filter(alert => !alert.isOwnAlert);
        break;
      case 'unresolved':
        filtered = filtered.filter(alert => !alert.resolved);
        break;
      case 'all':
      default:
        break;
    }

    // Filter by distance
    if (showDistanceFilter) {
      filtered = filtered.filter(alert => {
        const distance = calculateDistance(
          userLocation.latitude, userLocation.longitude,
          alert.location.latitude, alert.location.longitude
        );
        return distance <= distanceFilter;
      });
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const filteredAlerts = getFilteredAlerts();

  const renderAlert = ({ item }: { item: SafetyAlert }) => {
    const distance = calculateDistance(
      userLocation.latitude, userLocation.longitude,
      item.location.latitude, item.location.longitude
    );

    return (
      <TouchableOpacity
        style={[
          styles.alertCard,
          item.isOwnAlert ? styles.ownAlertCard : styles.otherAlertCard
        ]}
        onPress={() => showAlertDetails(item)}
      >
        <View style={styles.alertHeader}>
          <View style={[
            styles.alertIcon,
            { backgroundColor: item.isOwnAlert ? '#E3F2FD' : '#FFF3E0' }
          ]}>
            <Ionicons
              name={getAlertIcon(item.type) as keyof typeof Ionicons.glyphMap}
              size={20}
              color={getAlertColor(item.type, item.resolved)}
            />
          </View>
          <View style={styles.alertInfo}>
            <Text style={styles.alertType}>{getTypeText(item.type)}</Text>
            <Text style={styles.alertTime}>{formatDate(item.timestamp)}</Text>
            <Text style={styles.alertReporter}>
              {item.reportedBy} • {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`} away
            </Text>
          </View>
          <View style={styles.alertStatus}>
            {item.resolved ? (
              <View style={styles.resolvedBadge}>
                <Text style={styles.resolvedText}>Resolved</Text>
              </View>
            ) : (
              <View style={styles.unresolvedBadge}>
                <Text style={styles.unresolvedText}>Active</Text>
              </View>
            )}
          </View>
        </View>
        
        <Text style={styles.alertDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
        {item.isOwnAlert && (
          <View style={styles.alertActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.toggleButton]}
              onPress={() => toggleResolveStatus(item.id)}
            >
              <Ionicons
                name={item.resolved ? 'close-circle' : 'checkmark-circle'}
                size={16}
                color={item.resolved ? '#FF9800' : '#4CAF50'}
              />
              <Text style={[styles.actionText, { color: item.resolved ? '#FF9800' : '#4CAF50' }]}>
                {item.resolved ? 'Mark Unresolved' : 'Mark Resolved'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => deleteAlert(item.id)}
            >
              <Ionicons name="trash" size={16} color="#F44336" />
              <Text style={[styles.actionText, { color: '#F44336' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filter Controls */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>
            All ({alerts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'own' && styles.activeFilter]}
          onPress={() => setFilter('own')}
        >
          <Text style={[styles.filterText, filter === 'own' && styles.activeFilterText]}>
            Mine ({alerts.filter(a => a.isOwnAlert).length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'others' && styles.activeFilter]}
          onPress={() => setFilter('others')}
        >
          <Text style={[styles.filterText, filter === 'others' && styles.activeFilterText]}>
            Others ({alerts.filter(a => !a.isOwnAlert).length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'unresolved' && styles.activeFilter]}
          onPress={() => setFilter('unresolved')}
        >
          <Text style={[styles.filterText, filter === 'unresolved' && styles.activeFilterText]}>
            Active ({alerts.filter(a => !a.resolved).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Distance Filter */}
      <View style={styles.distanceFilterContainer}>
        <TouchableOpacity
          style={styles.distanceToggle}
          onPress={() => setShowDistanceFilter(!showDistanceFilter)}
        >
          <Ionicons name="location" size={16} color="#1976D2" />
          <Text style={styles.distanceToggleText}>
            Distance Filter {showDistanceFilter ? 'ON' : 'OFF'}
          </Text>
          <Ionicons 
            name={showDistanceFilter ? "chevron-up" : "chevron-down"} 
            size={16} 
            color="#1976D2" 
          />
        </TouchableOpacity>
        
        {showDistanceFilter && (
          <View style={styles.distanceControls}>
            <Text style={styles.distanceLabel}>Within {distanceFilter}km</Text>
            <View style={styles.distanceSlider}>
              <TextInput
                style={styles.distanceInput}
                value={distanceFilter.toString()}
                onChangeText={(text) => {
                  const value = parseFloat(text) || 0;
                  setDistanceFilter(Math.max(0.1, Math.min(50, value)));
                }}
                keyboardType="numeric"
              />
              <Text style={styles.distanceUnit}>km</Text>
            </View>
          </View>
        )}
      </View>

      {/* Alert List */}
      <FlatList
        data={filteredAlerts}
        keyExtractor={(item) => item.id}
        renderItem={renderAlert}
        style={styles.alertsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="shield-checkmark" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {filter === 'all' ? 'No alert history available' : 
               filter === 'own' ? 'No personal alerts' :
               filter === 'others' ? 'No community alerts' : 'No active alerts'}
            </Text>
            <Text style={styles.emptySubtext}>
              SafeSpace is monitoring your environment
            </Text>
          </View>
        }
      />

      {/* Statistics */}
      {alerts.length > 0 && (
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{filteredAlerts.length}</Text>
            <Text style={styles.statLabel}>Showing</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{alerts.filter(a => a.isOwnAlert).length}</Text>
            <Text style={styles.statLabel}>Your Alerts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{alerts.filter(a => !a.isOwnAlert).length}</Text>
            <Text style={styles.statLabel}>Community</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{alerts.filter(a => !a.resolved).length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginHorizontal: 2,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  distanceFilterContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  distanceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  distanceToggleText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
  },
  distanceControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  distanceLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  distanceSlider: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: 60,
    textAlign: 'center',
    fontSize: 14,
  },
  distanceUnit: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  activeFilter: {
    backgroundColor: '#1976D2',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: 'white',
  },
  alertsList: {
    flex: 1,
    padding: 16,
  },
  alertCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  alertTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  alertReporter: {
    fontSize: 11,
    color: '#999',
    marginTop: 1,
  },
  ownAlertCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#1976D2',
  },
  otherAlertCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  alertStatus: {
    alignItems: 'flex-end',
  },
  resolvedBadge: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  resolvedText: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: '500',
  },
  unresolvedBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unresolvedText: {
    fontSize: 10,
    color: '#FF9800',
    fontWeight: '500',
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  alertActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
  },
  toggleButton: {
    flex: 1,
    marginRight: 8,
    justifyContent: 'center',
  },
  deleteButton: {
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

export default AlertHistoryScreen;