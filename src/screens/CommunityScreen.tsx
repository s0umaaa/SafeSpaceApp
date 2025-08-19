import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserLocation } from '../types';

interface CommunityPost {
  id: string;
  authorName: string;
  timestamp: Date;
  title: string;
  content: string;
  category: 'safety_tip' | 'incident_report' | 'general' | 'help_request';
  location: {
    latitude: number;
    longitude: number;
  };
  urgency: 'low' | 'medium' | 'high' | 'critical';
  likes: number;
  replies: number;
  isLiked?: boolean;
}

const CommunityScreen: React.FC = () => {
  const userLocation: UserLocation = {
    latitude: -37.8136,
    longitude: 144.9631,
    accuracy: 10,
  };

  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: '1',
      authorName: 'Sarah M.',
      timestamp: new Date('2024-01-15T16:20:00'),
      title: 'Poorly lit area on Collins Street',
      content: 'Be careful around Collins Street after 8 PM. The street lighting is very poor between Queen and Elizabeth streets. Spotted suspicious individuals loitering.',
      category: 'safety_tip',
      location: { latitude: -37.8100, longitude: 144.9600 },
      urgency: 'medium',
      likes: 12,
      replies: 3,
      isLiked: false,
    },
    {
      id: '2',
      authorName: 'Mike J.',
      timestamp: new Date('2024-01-15T15:10:00'),
      title: 'Loud construction noise near Flinders Station',
      content: 'Major construction work happening near Flinders Street Station. Very loud noise that could mask other sounds. Stay alert in the area.',
      category: 'incident_report',
      location: { latitude: -37.8150, longitude: 144.9650 },
      urgency: 'low',
      likes: 8,
      replies: 1,
      isLiked: true,
    },
    {
      id: '3',
      authorName: 'Emily R.',
      timestamp: new Date('2024-01-15T13:45:00'),
      title: 'Suspicious individual following people',
      content: 'Alert: Someone has been following people on Bourke Street for the past hour. Described as tall, wearing a dark hoodie. Police have been notified.',
      category: 'incident_report',
      location: { latitude: -37.8080, longitude: 144.9620 },
      urgency: 'high',
      likes: 25,
      replies: 7,
      isLiked: false,
    },
    {
      id: '4',
      authorName: 'Alex K.',
      timestamp: new Date('2024-01-15T12:30:00'),
      title: 'Safe walking group forming',
      content: 'Looking to form a walking group for evening commutes from CBD to South Yarra. Safety in numbers! DM if interested.',
      category: 'general',
      location: { latitude: -37.8120, longitude: 144.9580 },
      urgency: 'low',
      likes: 15,
      replies: 12,
      isLiked: true,
    },
    {
      id: '5',
      authorName: 'Jessica L.',
      timestamp: new Date('2024-01-14T18:20:00'),
      title: 'Help: Lost in laneway behind Queen Street',
      content: 'Can anyone help me find my way back to Queen Street from this laneway? It\'s very poorly lit and I feel unsafe.',
      category: 'help_request',
      location: { latitude: -37.8200, longitude: 144.9580 },
      urgency: 'critical',
      likes: 5,
      replies: 8,
      isLiked: false,
    },
  ]);

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'safety_tip' | 'incident_report' | 'general' | 'help_request'>('all');
  const [distanceFilter, setDistanceFilter] = useState<number>(5); // km
  const [showDistanceFilter, setShowDistanceFilter] = useState(false);
  const [isNewPostModalVisible, setIsNewPostModalVisible] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'general' as CommunityPost['category'],
    urgency: 'low' as CommunityPost['urgency'],
  });

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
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
      Alert.alert('Refresh Complete', 'Latest community posts have been loaded.');
    }, 1000);
  };

  const getCategoryIcon = (category: CommunityPost['category']) => {
    switch (category) {
      case 'safety_tip': return 'shield-checkmark';
      case 'incident_report': return 'warning';
      case 'general': return 'chatbubble';
      case 'help_request': return 'help-circle';
      default: return 'information-circle';
    }
  };

  const getCategoryColor = (category: CommunityPost['category']) => {
    switch (category) {
      case 'safety_tip': return '#1976D2';
      case 'incident_report': return '#FF9800';
      case 'general': return '#4CAF50';
      case 'help_request': return '#F44336';
      default: return '#666';
    }
  };

  const getUrgencyColor = (urgency: CommunityPost['urgency']) => {
    switch (urgency) {
      case 'low': return '#1976D2';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#800080';
      default: return '#666';
    }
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
      return date.toLocaleDateString('en-AU', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  const toggleLike = (postId: string) => {
    setPosts(prev =>
      prev.map(post =>
        post.id === postId
          ? { 
              ...post, 
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
              isLiked: !post.isLiked 
            }
          : post
      )
    );
  };

  const createNewPost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      Alert.alert('Error', 'Please enter both title and content for your post.');
      return;
    }

    const post: CommunityPost = {
      id: Date.now().toString(),
      authorName: 'You',
      timestamp: new Date(),
      title: newPost.title,
      content: newPost.content,
      category: newPost.category,
      location: {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      },
      urgency: newPost.urgency,
      likes: 0,
      replies: 0,
      isLiked: false,
    };

    setPosts(prev => [post, ...prev]);
    setNewPost({
      title: '',
      content: '',
      category: 'general',
      urgency: 'low',
    });
    setIsNewPostModalVisible(false);
    Alert.alert('Success', 'Your post has been shared with the community!');
  };

  const getFilteredPosts = () => {
    let filtered = posts;

    
    if (filter !== 'all') {
      filtered = filtered.filter(post => post.category === filter);
    }

    
    if (showDistanceFilter) {
      filtered = filtered.filter(post => {
        const distance = calculateDistance(
          userLocation.latitude, userLocation.longitude,
          post.location.latitude, post.location.longitude
        );
        return distance <= distanceFilter;
      });
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const filteredPosts = getFilteredPosts();

  const renderPost = ({ item }: { item: CommunityPost }) => {
    const distance = calculateDistance(
      userLocation.latitude, userLocation.longitude,
      item.location.latitude, item.location.longitude
    );

    return (
      <View style={[
        styles.postCard,
        item.urgency === 'critical' && styles.criticalPost
      ]}>
        <View style={styles.postHeader}>
          <View style={[
            styles.categoryIcon,
            { backgroundColor: getCategoryColor(item.category) }
          ]}>
            <Ionicons
              name={getCategoryIcon(item.category) as keyof typeof Ionicons.glyphMap}
              size={16}
              color="white"
            />
          </View>
          <View style={styles.postInfo}>
            <View style={styles.authorRow}>
              <Text style={styles.authorName}>{item.authorName}</Text>
              <View style={[
                styles.urgencyBadge,
                { backgroundColor: getUrgencyColor(item.urgency) }
              ]}>
                <Text style={styles.urgencyText}>{item.urgency.toUpperCase()}</Text>
              </View>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.postTime}>{formatTime(item.timestamp)}</Text>
              <Text style={styles.postDistance}>
                • {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`} away
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.postTitle}>{item.title}</Text>
        <Text style={styles.postContent} numberOfLines={3}>
          {item.content}
        </Text>

        <View style={styles.postActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => toggleLike(item.id)}
          >
            <Ionicons
              name={item.isLiked ? "heart" : "heart-outline"}
              size={18}
              color={item.isLiked ? "#F44336" : "#666"}
            />
            <Text style={[styles.actionText, item.isLiked && { color: "#F44336" }]}>
              {item.likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={18} color="#666" />
            <Text style={styles.actionText}>{item.replies}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={18} color="#666" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filter Controls */}
      <View style={styles.filterContainer}>
        <View style={styles.categoryFilters}>
          {[
            { key: 'all', label: 'All', count: posts.length },
            { key: 'safety_tip', label: 'Tips', count: posts.filter(p => p.category === 'safety_tip').length },
            { key: 'incident_report', label: 'Reports', count: posts.filter(p => p.category === 'incident_report').length },
            { key: 'help_request', label: 'Help', count: posts.filter(p => p.category === 'help_request').length },
          ].map((filterItem) => (
            <TouchableOpacity
              key={filterItem.key}
              style={[
                styles.filterButton,
                filter === filterItem.key && styles.activeFilter
              ]}
              onPress={() => setFilter(filterItem.key as any)}
            >
              <Text style={[
                styles.filterText,
                filter === filterItem.key && styles.activeFilterText
              ]}>
                {filterItem.label} ({filterItem.count})
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Distance Filter */}
        <TouchableOpacity
          style={styles.distanceToggle}
          onPress={() => setShowDistanceFilter(!showDistanceFilter)}
        >
          <Ionicons name="location" size={16} color="#1976D2" />
          <Text style={styles.distanceToggleText}>
            Distance Filter {showDistanceFilter ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Distance Filter Control */}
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

      {/* Posts List */}
      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        style={styles.postsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No posts found</Text>
            <Text style={styles.emptySubtext}>
              Be the first to share something with the community!
            </Text>
          </View>
        }
      />

      {/* New Post Button */}
      <TouchableOpacity
        style={styles.newPostButton}
        onPress={() => setIsNewPostModalVisible(true)}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>

      {/* New Post Modal */}
      <Modal
        visible={isNewPostModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsNewPostModalVisible(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Post</Text>
            <TouchableOpacity onPress={createNewPost}>
              <Text style={styles.saveButton}>Post</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.textInput}
                value={newPost.title}
                onChangeText={(text) => setNewPost(prev => ({ ...prev, title: text }))}
                placeholder="What's happening in your area?"
                multiline={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Content</Text>
              <TextInput
                style={[styles.textInput, styles.contentInput]}
                value={newPost.content}
                onChangeText={(text) => setNewPost(prev => ({ ...prev, content: text }))}
                placeholder="Share details about the situation..."
                multiline={true}
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.categorySelector}>
                {[
                  { key: 'general', label: 'General', icon: 'chatbubble' },
                  { key: 'safety_tip', label: 'Safety Tip', icon: 'shield-checkmark' },
                  { key: 'incident_report', label: 'Incident Report', icon: 'warning' },
                  { key: 'help_request', label: 'Help Request', icon: 'help-circle' },
                ].map((cat) => (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.categoryOption,
                      newPost.category === cat.key && styles.selectedCategory
                    ]}
                    onPress={() => setNewPost(prev => ({ ...prev, category: cat.key as any }))}
                  >
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={newPost.category === cat.key ? 'white' : '#666'}
                    />
                    <Text style={[
                      styles.categoryOptionText,
                      newPost.category === cat.key && { color: 'white' }
                    ]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Urgency Level</Text>
              <View style={styles.urgencySelector}>
                {[
                  { key: 'low', label: 'Low' },
                  { key: 'medium', label: 'Medium' },
                  { key: 'high', label: 'High' },
                  { key: 'critical', label: 'Critical' },
                ].map((urg) => (
                  <TouchableOpacity
                    key={urg.key}
                    style={[
                      styles.urgencyOption,
                      { borderColor: getUrgencyColor(urg.key as any) },
                      newPost.urgency === urg.key && {
                        backgroundColor: getUrgencyColor(urg.key as any)
                      }
                    ]}
                    onPress={() => setNewPost(prev => ({ ...prev, urgency: urg.key as any }))}
                  >
                    <Text style={[
                      styles.urgencyOptionText,
                      { color: getUrgencyColor(urg.key as any) },
                      newPost.urgency === urg.key && { color: 'white' }
                    ]}>
                      {urg.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
  },
  filterContainer: {
    backgroundColor: 'white',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  categoryFilters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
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
  activeFilter: {
    backgroundColor: '#1976D2',
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  activeFilterText: {
    color: 'white',
  },
  distanceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  distanceToggleText: {
    fontSize: 14,
    color: '#1976D2',
    marginLeft: 8,
    fontWeight: '500',
  },
  distanceControls: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
  postsList: {
    flex: 1,
    padding: 16,
  },
  postCard: {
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
  criticalPost: {
    borderLeftWidth: 4,
    borderLeftColor: '#800080',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  postInfo: {
    flex: 1,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  authorName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  urgencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  urgencyText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postTime: {
    fontSize: 12,
    color: '#666',
  },
  postDistance: {
    fontSize: 12,
    color: '#666',
  },
  postTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  postContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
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
    textAlign: 'center',
  },
  newPostButton: {
    position: 'absolute',
    bottom: 80,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1976D2',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cancelButton: {
    color: '#1976D2',
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveButton: {
    color: '#1976D2',
    fontSize: 16,
    fontWeight: 'bold',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  contentInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
  },
  selectedCategory: {
    backgroundColor: '#1976D2',
  },
  categoryOptionText: {
    fontSize: 12,
    marginLeft: 6,
    color: '#666',
    fontWeight: '500',
  },
  urgencySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyOption: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  urgencyOptionText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default CommunityScreen;