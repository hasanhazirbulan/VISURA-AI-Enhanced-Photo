import AsyncStorage from '@react-native-async-storage/async-storage';

interface Enhancement {
  id: string;
  originalUrl: string;
  enhancedUrl: string;
  prompt: string;
  timestamp: Date;
  isFavorite: boolean;
}

const STORAGE_KEY = 'visura_enhancements';

export async function saveEnhancement(enhancement: Omit<Enhancement, 'id' | 'isFavorite'>): Promise<void> {
  try {
    const existingData = await AsyncStorage.getItem(STORAGE_KEY);
    const enhancements: Enhancement[] = existingData ? JSON.parse(existingData) : [];
    
    const newEnhancement: Enhancement = {
      ...enhancement,
      id: generateId(),
      isFavorite: false,
    };
    
    enhancements.unshift(newEnhancement); // Add to beginning
    
    // Keep only last 50 enhancements to manage storage
    const trimmedEnhancements = enhancements.slice(0, 50);
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedEnhancements));
  } catch (error) {
    console.error('Failed to save enhancement:', error);
  }
}

export async function getEnhancementHistory(): Promise<Enhancement[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    
    const enhancements = JSON.parse(data);
    // Convert timestamp strings back to Date objects
    return enhancements.map((item: any) => ({
      ...item,
      timestamp: new Date(item.timestamp),
    }));
  } catch (error) {
    console.error('Failed to get enhancement history:', error);
    return [];
  }
}

export async function toggleFavorite(id: string): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return;
    
    const enhancements: Enhancement[] = JSON.parse(data);
    const updatedEnhancements = enhancements.map(item =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEnhancements));
  } catch (error) {
    console.error('Failed to toggle favorite:', error);
  }
}

export async function deleteEnhancement(id: string): Promise<void> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return;
    
    const enhancements: Enhancement[] = JSON.parse(data);
    const filteredEnhancements = enhancements.filter(item => item.id !== id);
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEnhancements));
  } catch (error) {
    console.error('Failed to delete enhancement:', error);
  }
}

export async function clearAllHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}