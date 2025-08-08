import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export interface ImageInfo {
  uri: string;
  width: number;
  height: number;
  size: number; // in bytes
}

export async function getImageInfo(uri: string): Promise<ImageInfo> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) {
      throw new Error('Image file does not exist');
    }

    // For basic info, we'll need to manipulate to get dimensions
    const manipulated = await manipulateAsync(uri, [], { format: SaveFormat.JPEG });
    
    return {
      uri: manipulated.uri,
      width: manipulated.width,
      height: manipulated.height,
      size: info.size || 0,
    };
  } catch (error) {
    console.error('Failed to get image info:', error);
    throw error;
  }
}

export async function compressImage(
  uri: string, 
  maxWidth: number = 1920, 
  maxHeight: number = 1920,
  quality: number = 0.8
): Promise<string> {
  try {
    const result = await manipulateAsync(
      uri,
      [
        {
          resize: {
            width: maxWidth,
            height: maxHeight,
          },
        },
      ],
      {
        compress: quality,
        format: SaveFormat.JPEG,
      }
    );
    
    return result.uri;
  } catch (error) {
    console.error('Failed to compress image:', error);
    return uri; // Return original if compression fails
  }
}

export async function rotateImage(uri: string, rotation: number): Promise<string> {
  try {
    const result = await manipulateAsync(
      uri,
      [{ rotate: rotation }],
      { format: SaveFormat.JPEG }
    );
    
    return result.uri;
  } catch (error) {
    console.error('Failed to rotate image:', error);
    return uri;
  }
}

export function isValidImageFormat(uri: string): boolean {
  const validFormats = ['.jpg', '.jpeg', '.png', '.webp', '.heic'];
  const lowerUri = uri.toLowerCase();
  return validFormats.some(format => lowerUri.includes(format));
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export async function createThumbnail(
  uri: string, 
  size: number = 200
): Promise<string> {
  try {
    const result = await manipulateAsync(
      uri,
      [
        {
          resize: {
            width: size,
            height: size,
          },
        },
      ],
      {
        compress: 0.7,
        format: SaveFormat.JPEG,
      }
    );
    
    return result.uri;
  } catch (error) {
    console.error('Failed to create thumbnail:', error);
    return uri;
  }
}

// Convert blob to base64 for API transmission
export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}