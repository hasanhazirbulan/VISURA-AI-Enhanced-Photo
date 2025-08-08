// N8N Webhook Integration for AI Photo Enhancement
const N8N_WEBHOOK_URL = 'https://hasanovic.app.n8n.cloud/webhook-test/2bf8c0c1-a704-462b-90ea-664e88412f53';

// Fallback Direct API Configuration
const FAL_API_URL = 'https://queue.fal.run/fal-ai/flux-pro/kontext';
const FAL_API_KEY = '22ea4716-2174-4f96-b52b-f6c37f3d347e:2b0a637c3fb0af55e3a7abb1b64e6209';

interface EnhancementResponse {
  enhancedUrl: string;
  prompt: string;
  processingTime?: number;
}

export async function enhancePhoto(
  imageUri: string, 
  customPrompt?: string
): Promise<EnhancementResponse> {
  try {
    // Primary method: N8N Webhook
    return await enhanceViaWebhook(imageUri, customPrompt);
  } catch (error) {
    console.warn('N8N webhook failed, trying direct API:', error);
    // Fallback: Direct FAL AI API
    return await enhanceViaDirect(imageUri, customPrompt);
  }
}

async function enhanceViaWebhook(
  imageUri: string, 
  customPrompt?: string
): Promise<EnhancementResponse> {
  const startTime = Date.now();

  try {
    // Convert image to blob for upload
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Create FormData for N8N webhook
    const formData = new FormData();
    formData.append('query', blob, 'photo.jpg');
    
    // Add custom prompt if provided
    if (customPrompt) {
      formData.append('prompt', customPrompt);
    } else {
      // Default enhancement prompt
      formData.append('prompt', 
        "Transform this photo into a professional, high-quality portrait. " +
        "Enhance lighting, improve skin tone, adjust background for a clean professional look, " +
        "and optimize overall image quality while maintaining natural appearance."
      );
    }

    // Submit to N8N webhook
    const webhookResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!webhookResponse.ok) {
      throw new Error(`Webhook request failed: ${webhookResponse.status}`);
    }

    const result = await webhookResponse.json();
    
    // N8N workflow handles the entire FAL AI process
    // Expected response format from N8N:
    // { success: true, enhancedUrl: "https://...", prompt: "..." }
    
    if (!result.success || !result.enhancedUrl) {
      throw new Error('Invalid response from enhancement service');
    }

    const processingTime = Date.now() - startTime;

    return {
      enhancedUrl: result.enhancedUrl,
      prompt: result.prompt || customPrompt || 'AI Enhancement',
      processingTime,
    };

  } catch (error) {
    console.error('Webhook enhancement failed:', error);
    throw error;
  }
}

async function enhanceViaDirect(
  imageUri: string, 
  customPrompt?: string
): Promise<EnhancementResponse> {
  const startTime = Date.now();

  try {
    // Convert image to blob
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Create FormData for direct API
    const formData = new FormData();
    formData.append('image_url', blob, 'photo.jpg');
    formData.append('prompt', 
      customPrompt || 
      "professional headshot enhancement, improve lighting and background, high quality"
    );

    // Submit to FAL AI directly
    const apiResponse = await fetch(FAL_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${FAL_API_KEY}`,
      },
      body: formData,
    });

    if (!apiResponse.ok) {
      throw new Error(`API request failed: ${apiResponse.status}`);
    }

    const result = await apiResponse.json();
    
    // Handle FAL AI response format
    let enhancedUrl = '';
    
    if (result.images && result.images.length > 0) {
      enhancedUrl = result.images[0].url;
    } else if (result.image) {
      enhancedUrl = result.image.url || result.image;
    } else {
      throw new Error('No enhanced image URL in response');
    }

    const processingTime = Date.now() - startTime;

    return {
      enhancedUrl,
      prompt: customPrompt || 'AI Enhancement',
      processingTime,
    };

  } catch (error) {
    console.error('Direct API enhancement failed:', error);
    throw error;
  }
}

// Utility function to validate image URLs
export function isValidImageUrl(url: string): boolean {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const urlLower = url.toLowerCase();
  return imageExtensions.some(ext => urlLower.includes(ext)) || url.startsWith('data:image/');
}

// Retry mechanism for failed requests
export async function retryRequest<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  throw new Error('All retries failed');
}