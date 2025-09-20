export interface ImageMergeResult {
  mergedImageUrl: string;
  word1: string;
  word2: string;
}

export async function mergeImagesWithReplicate(image1Base64: string, image2Base64: string, word1: string, word2: string): Promise<ImageMergeResult> {
  try {
    console.log(`Merging uploaded images for words: "${word1}" + "${word2}"`);
    
    // Call our Netlify function instead of Replicate directly
    const response = await fetch('/.netlify/functions/merge-images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image1Base64,
        image2Base64,
        word1,
        word2
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`Netlify function error: ${response.status}`, errorData);
      throw new Error(`Netlify function error: ${response.status}`);
    }

    const result = await response.json();
    console.log('Image merge successful');
    
    return {
      mergedImageUrl: result.mergedImageUrl,
      word1: result.word1,
      word2: result.word2
    };
  } catch (error) {
    console.error('Error merging images:', error);
    
    // Fallback to a placeholder image
    return {
      mergedImageUrl: `https://picsum.photos/400/400?random=${Math.floor(Math.random() * 1000)}`,
      word1,
      word2
    };
  }
}