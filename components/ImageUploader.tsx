import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Camera, Upload, Sparkles } from 'lucide-react-native';

interface ImageUploaderProps {
  selectedImage: string | null;
  onImageSelect: (imageUri: string) => void;
  onEnhance: () => void;
}

export function ImageUploader({ selectedImage, onImageSelect, onEnhance }: ImageUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need access to your photos to enhance them.');
      return false;
    }
    return true;
  };

  const handleSelectFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setIsLoading(true);
    triggerHaptic();

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        onImageSelect(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image from gallery');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need camera access to take photos.');
      return;
    }

    setIsLoading(true);
    triggerHaptic();

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        onImageSelect(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture photo');
    } finally {
      setIsLoading(false);
    }
  };

  if (selectedImage) {
    return (
      <View style={styles.selectedContainer}>
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)']}
            style={styles.imageOverlay}>
            <TouchableOpacity 
              style={styles.changeImageButton}
              onPress={handleSelectFromGallery}>
              <Text style={styles.changeImageText}>Change Photo</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <TouchableOpacity style={styles.enhanceButton} onPress={onEnhance}>
          <LinearGradient
            colors={['#6366f1', '#8b5cf6']}
            style={styles.enhanceGradient}>
            <Sparkles size={24} color="white" strokeWidth={2} />
            <Text style={styles.enhanceButtonText}>Enhance with AI</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.uploaderContainer}>
      <Text style={styles.uploadTitle}>Choose Your Photo</Text>
      <Text style={styles.uploadSubtitle}>Select a photo to transform with AI magic</Text>

      <View style={styles.uploadOptions}>
        <TouchableOpacity 
          style={styles.uploadOption}
          onPress={handleSelectFromGallery}
          disabled={isLoading}>
          <LinearGradient
            colors={['rgba(99, 102, 241, 0.1)', 'rgba(139, 92, 246, 0.1)']}
            style={styles.uploadOptionGradient}>
            <Upload size={32} color="#6366f1" strokeWidth={2} />
            <Text style={styles.uploadOptionTitle}>Gallery</Text>
            <Text style={styles.uploadOptionSubtitle}>Choose from photos</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.uploadOption}
          onPress={handleTakePhoto}
          disabled={isLoading}>
          <LinearGradient
            colors={['rgba(244, 114, 182, 0.1)', 'rgba(236, 72, 153, 0.1)']}
            style={styles.uploadOptionGradient}>
            <Camera size={32} color="#f472b6" strokeWidth={2} />
            <Text style={styles.uploadOptionTitle}>Camera</Text>
            <Text style={styles.uploadOptionSubtitle}>Take a new photo</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>💡 Pro Tips:</Text>
        <Text style={styles.tipText}>• Use well-lit photos for best results</Text>
        <Text style={styles.tipText}>• Face should be clearly visible</Text>
        <Text style={styles.tipText}>• Avoid blurry or low-quality images</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  uploaderContainer: {
    alignItems: 'center',
  },
  uploadTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  uploadSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 32,
    textAlign: 'center',
  },
  uploadOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32,
  },
  uploadOption: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  uploadOptionGradient: {
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  uploadOptionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginTop: 12,
    marginBottom: 4,
  },
  uploadOptionSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  selectedContainer: {
    width: '100%',
    alignItems: 'center',
  },
  imagePreviewContainer: {
    width: '100%',
    height: 400,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    position: 'relative',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    justifyContent: 'flex-end',
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  changeImageButton: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  changeImageText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  enhanceButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  enhanceGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  enhanceButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },
  tipContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 4,
    lineHeight: 20,
  },
});