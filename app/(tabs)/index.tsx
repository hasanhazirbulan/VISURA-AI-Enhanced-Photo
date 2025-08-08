import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Camera, Upload, Sparkles, Zap, Crown, Star } from 'lucide-react-native';
import { ImageUploader } from '@/components/ImageUploader';
import { ProcessingScreen } from '@/components/ProcessingScreen';
import { ResultsScreen } from '@/components/ResultsScreen';
import { enhancePhoto } from '@/services/api';

type AppState = 'upload' | 'processing' | 'results';

interface EnhancementResult {
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: Date;
}

export default function HomeScreen() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [enhancementResult, setEnhancementResult] = useState<EnhancementResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const handleImageSelect = async (imageUri: string) => {
    setSelectedImage(imageUri);
    triggerHaptic();
  };

  const handleEnhancePhoto = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setAppState('processing');
    triggerHaptic();

    try {
      const result = await enhancePhoto(selectedImage);
      
      setEnhancementResult({
        originalUrl: selectedImage,
        enhancedUrl: result.enhancedUrl,
        prompt: result.prompt || 'AI Enhancement',
        timestamp: new Date(),
      });
      
      setAppState('results');
    } catch (error) {
      Alert.alert('Enhancement Failed', 'Please try again with a different image.');
      setAppState('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartOver = () => {
    setAppState('upload');
    setSelectedImage(null);
    setEnhancementResult(null);
    triggerHaptic();
  };

  const renderContent = () => {
    switch (appState) {
      case 'processing':
        return <ProcessingScreen />;
      case 'results':
        return enhancementResult ? (
          <ResultsScreen 
            result={enhancementResult} 
            onStartOver={handleStartOver}
          />
        ) : null;
      default:
        return (
          <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <LinearGradient
              colors={['#0f0f23', '#1a1a2e', '#16213e']}
              style={styles.gradient}>
              
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.logo}>Visura</Text>
                <Text style={styles.tagline}>Transform Your Photos with AI Magic</Text>
              </View>

              {/* Hero Features */}
              <View style={styles.featuresContainer}>
                <View style={styles.featureRow}>
                  <View style={styles.feature}>
                    <Sparkles size={24} color="#6366f1" strokeWidth={2} />
                    <Text style={styles.featureText}>AI Magic</Text>
                  </View>
                  <View style={styles.feature}>
                    <Zap size={24} color="#f472b6" strokeWidth={2} />
                    <Text style={styles.featureText}>Instant Results</Text>
                  </View>
                </View>
                <View style={styles.featureRow}>
                  <View style={styles.feature}>
                    <Crown size={24} color="#10b981" strokeWidth={2} />
                    <Text style={styles.featureText}>Professional Quality</Text>
                  </View>
                  <View style={styles.feature}>
                    <Star size={24} color="#f59e0b" strokeWidth={2} />
                    <Text style={styles.featureText}>Studio Perfect</Text>
                  </View>
                </View>
              </View>

              {/* Upload Section */}
              <View style={styles.uploadSection}>
                <ImageUploader
                  selectedImage={selectedImage}
                  onImageSelect={handleImageSelect}
                  onEnhance={handleEnhancePhoto}
                />
              </View>

              {/* Enhancement Presets */}
              <View style={styles.presetsContainer}>
                <Text style={styles.presetsTitle}>Popular Enhancement Styles</Text>
                <View style={styles.presetGrid}>
                  {presets.map((preset) => (
                    <TouchableOpacity key={preset.id} style={styles.presetCard}>
                      <LinearGradient
                        colors={preset.gradient}
                        style={styles.presetGradient}>
                        <preset.icon size={20} color="white" strokeWidth={2} />
                        <Text style={styles.presetName}>{preset.name}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </LinearGradient>
          </ScrollView>
        );
    }
  };

  return renderContent();
}

const presets = [
  { id: 1, name: 'Professional', icon: Crown, gradient: ['#6366f1', '#8b5cf6'] },
  { id: 2, name: 'Creative', icon: Sparkles, gradient: ['#f472b6', '#ec4899'] },
  { id: 3, name: 'Social Media', icon: Star, gradient: ['#10b981', '#059669'] },
  { id: 4, name: 'Glamour', icon: Zap, gradient: ['#f59e0b', '#d97706'] },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  logo: {
    fontSize: 42,
    fontWeight: '800',
    color: 'white',
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '500',
  },
  featuresContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  feature: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  featureText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  uploadSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  presetsContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  presetsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetCard: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  presetGradient: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  presetName: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
});