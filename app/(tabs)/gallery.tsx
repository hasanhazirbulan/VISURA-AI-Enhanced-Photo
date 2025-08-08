import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Download, Share2, Trash2 } from 'lucide-react-native';
import { getEnhancementHistory, toggleFavorite, deleteEnhancement } from '@/services/storage';

interface Enhancement {
  id: string;
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: Date;
  isFavorite: boolean;
}

const { width } = Dimensions.get('window');
const imageSize = (width - 48) / 2;

export default function GalleryScreen() {
  const [enhancements, setEnhancements] = useState<Enhancement[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'favorites'>('all');

  useEffect(() => {
    loadEnhancements();
  }, []);

  const loadEnhancements = async () => {
    const history = await getEnhancementHistory();
    setEnhancements(history);
  };

  const handleToggleFavorite = async (id: string) => {
    await toggleFavorite(id);
    loadEnhancements();
  };

  const handleDelete = async (id: string) => {
    await deleteEnhancement(id);
    loadEnhancements();
  };

  const filteredEnhancements = selectedFilter === 'all' 
    ? enhancements 
    : enhancements.filter(item => item.isFavorite);

  return (
    <LinearGradient colors={['#0f0f23', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Gallery</Text>
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, selectedFilter === 'all' && styles.filterButtonActive]}
            onPress={() => setSelectedFilter('all')}>
            <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, selectedFilter === 'favorites' && styles.filterButtonActive]}
            onPress={() => setSelectedFilter('favorites')}>
            <Text style={[styles.filterText, selectedFilter === 'favorites' && styles.filterTextActive]}>
              Favorites
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.gallery} showsVerticalScrollIndicator={false}>
        {filteredEnhancements.length === 0 ? (
          <View style={styles.emptyState}>
            <Image 
              source={{ uri: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=400' }}
              style={styles.emptyImage}
            />
            <Text style={styles.emptyTitle}>No enhancements yet</Text>
            <Text style={styles.emptyText}>
              Start by enhancing your first photo in the Enhance tab
            </Text>
          </View>
        ) : (
          <View style={styles.gridContainer}>
            {filteredEnhancements.map((item) => (
              <View key={item.id} style={styles.imageCard}>
                <Image source={{ uri: item.enhancedUrl }} style={styles.enhancedImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  style={styles.imageOverlay}>
                  <View style={styles.imageActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleToggleFavorite(item.id)}>
                      <Heart 
                        size={20} 
                        color={item.isFavorite ? '#ef4444' : 'white'} 
                        fill={item.isFavorite ? '#ef4444' : 'none'}
                        strokeWidth={2}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                      <Share2 size={20} color="white" strokeWidth={2} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                      <Download size={20} color="white" strokeWidth={2} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(item.id)}>
                      <Trash2 size={20} color="#ef4444" strokeWidth={2} />
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterButtonActive: {
    backgroundColor: '#6366f1',
  },
  filterText: {
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: 14,
  },
  filterTextActive: {
    color: 'white',
  },
  gallery: {
    flex: 1,
    paddingHorizontal: 24,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageCard: {
    width: imageSize,
    height: imageSize,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  enhancedImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  actionButton: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 24,
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});