import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, ArrowRight, Star } from 'lucide-react-native';
import { getEnhancementHistory } from '@/services/storage';

interface Enhancement {
  id: string;
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: Date;
  isFavorite: boolean;
}

export default function HistoryScreen() {
  const [enhancements, setEnhancements] = useState<Enhancement[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const history = await getEnhancementHistory();
    // Sort by timestamp, most recent first
    const sorted = history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setEnhancements(sorted);
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <LinearGradient colors={['#0f0f23', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <Clock size={32} color="#6366f1" strokeWidth={2} />
        <Text style={styles.title}>Enhancement History</Text>
        <Text style={styles.subtitle}>Track your AI transformations</Text>
      </View>

      <ScrollView style={styles.historyList} showsVerticalScrollIndicator={false}>
        {enhancements.length === 0 ? (
          <View style={styles.emptyState}>
            <Clock size={64} color="#64748b" strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptyText}>
              Your enhancement history will appear here after you process your first photo
            </Text>
          </View>
        ) : (
          enhancements.map((item) => (
            <TouchableOpacity key={item.id} style={styles.historyItem}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.originalUrl }} style={styles.beforeImage} />
                <ArrowRight size={20} color="#6366f1" strokeWidth={2} />
                <Image source={{ uri: item.enhancedUrl }} style={styles.afterImage} />
              </View>
              
              <View style={styles.itemContent}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>AI Enhancement</Text>
                  {item.isFavorite && (
                    <Star size={16} color="#f59e0b" fill="#f59e0b" strokeWidth={2} />
                  )}
                </View>
                <Text style={styles.itemPrompt} numberOfLines={2}>
                  {item.prompt}
                </Text>
                <Text style={styles.itemTime}>
                  {formatTimestamp(item.timestamp)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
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
    paddingBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    marginTop: 12,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  historyList: {
    flex: 1,
    paddingHorizontal: 24,
  },
  historyItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  imageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  beforeImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  afterImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginLeft: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  itemPrompt: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 8,
    lineHeight: 20,
  },
  itemTime: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 24,
  },
});