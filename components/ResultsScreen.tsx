import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  PanResponder,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { 
  Download, 
  Share2, 
  RotateCcw, 
  Heart, 
  Star,
  ArrowLeft,
  ArrowRight 
} from 'lucide-react-native';

interface EnhancementResult {
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: Date;
}

interface ResultsScreenProps {
  result: EnhancementResult;
  onStartOver: () => void;
}

const { width } = Dimensions.get('window');

export function ResultsScreen({ result, onStartOver }: ResultsScreenProps) {
  const [showBefore, setShowBefore] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(width / 2);
  const [isDownloading, setIsDownloading] = useState(false);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt) => {
        const newPosition = Math.max(50, Math.min(width - 50, evt.nativeEvent.pageX));
        setSliderPosition(newPosition);
      },
      onPanResponderRelease: () => {
        triggerHaptic();
      },
    })
  ).current;

  const handleDownload = async () => {
    setIsDownloading(true);
    triggerHaptic();

    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need permission to save photos to your gallery');
        return;
      }

      const downloadedFile = await FileSystem.downloadAsync(
        result.enhancedUrl,
        FileSystem.documentDirectory + 'visura_enhanced.jpg'
      );

      const asset = await MediaLibrary.createAssetAsync(downloadedFile.uri);
      await MediaLibrary.createAlbumAsync('Visura', asset, false);

      Alert.alert('Success!', 'Enhanced photo saved to your gallery');
    } catch (error) {
      Alert.alert('Error', 'Failed to save photo');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    triggerHaptic();
    
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.enhancedUrl, {
          mimeType: 'image/jpeg',
          dialogTitle: 'Share your enhanced photo',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share photo');
    }
  };

  return (
    <LinearGradient colors={['#0f0f23', '#1a1a2e']} style={styles.container}>
      <View style={styles.header}>
        <Star size={32} color="#f59e0b" strokeWidth={2} />
        <Text style={styles.title}>✨ Enhancement Complete!</Text>
        <Text style={styles.subtitle}>Your photo has been transformed</Text>
      </View>

      {/* Before/After Comparison */}
      <View style={styles.comparisonContainer}>
        <View style={styles.imageContainer}>
          {/* Enhanced Image */}
          <Image source={{ uri: result.enhancedUrl }} style={styles.comparisonImage} />
          
          {/* Original Image Overlay */}
          <View
            style={[
              styles.originalOverlay,
              { width: sliderPosition },
            ]}>
            <Image source={{ uri: result.originalUrl }} style={styles.comparisonImage} />
          </View>

          {/* Slider */}
          <View
            style={[styles.slider, { left: sliderPosition - 2 }]}
            {...panResponder.panHandlers}>
            <View style={styles.sliderHandle}>
              <ArrowLeft size={12} color="white" strokeWidth={3} />
              <ArrowRight size={12} color="white" strokeWidth={3} />
            </View>
          </View>

          {/* Labels */}
          <View style={styles.labelsContainer}>
            <View style={styles.label}>
              <Text style={styles.labelText}>Before</Text>
            </View>
            <View style={styles.label}>
              <Text style={styles.labelText}>After</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleShare}>
            <Share2 size={24} color="#6366f1" strokeWidth={2} />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.downloadButton]}
            onPress={handleDownload}
            disabled={isDownloading}>
            <LinearGradient
              colors={['#6366f1', '#8b5cf6']}
              style={styles.downloadGradient}>
              <Download size={24} color="white" strokeWidth={2} />
              <Text style={styles.downloadText}>
                {isDownloading ? 'Saving...' : 'Download HD'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.startOverButton}
          onPress={onStartOver}>
          <RotateCcw size={20} color="#94a3b8" strokeWidth={2} />
          <Text style={styles.startOverText}>Enhance Another Photo</Text>
        </TouchableOpacity>
      </View>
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  comparisonContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  imageContainer: {
    height: 400,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  comparisonImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  originalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    overflow: 'hidden',
  },
  slider: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'white',
    zIndex: 10,
  },
  sliderHandle: {
    position: 'absolute',
    top: '50%',
    left: -16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -18 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  labelsContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  labelText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  actionsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  actionRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  downloadButton: {
    backgroundColor: 'transparent',
    padding: 0,
    overflow: 'hidden',
  },
  downloadGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  actionText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
  },
  downloadText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  startOverButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  startOverText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});