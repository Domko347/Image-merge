const OPENROUTER_API_KEY = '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';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

export interface AIGeneratedMemecoin {
  name: string;
  ticker: string;
  description: string;
  imageSearchTerm: string;
}

export async function generateMemecoinWithAI(word1: string, word2: string): Promise<AIGeneratedMemecoin> {
  try {
    const prompt = `Create a memecoin based on combining these two trending words: "${word1}" and "${word2}".

Generate a creative memecoin with:
1. A catchy name that combines or relates to both words
2. A ticker symbol (3-5 characters, all caps)
3. A fun, engaging description (2-3 sentences) that explains the concept and appeals to crypto/meme culture
4. Identify which of the two words ("${word1}" or "${word2}") represents an object, person, animal, or visual concept that could be found in an image search

Make it sound exciting and viral-worthy. The memecoin should feel like it could actually trend in the crypto community.

Respond in this exact JSON format:
{
  "name": "YourCoinName",
  "ticker": "TICK",
  "description": "Your description here that combines both words into an exciting memecoin concept.",
  "imageSearchTerm": "the word that represents a visual object/person/animal"
}`;

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'MemeGen AI'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_completion_tokens: 500
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenRouter API error: ${response.status} - ${errorText}`);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const content = data.choices[0].message.content;
      
      // Try to parse JSON response
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            name: parsed.name || `${word1}${word2}Coin`,
            ticker: parsed.ticker || `${word1.slice(0,2)}${word2.slice(0,2)}`.toUpperCase(),
            description: parsed.description || `The ultimate fusion of ${word1} and ${word2} energy in memecoin form.`,
            imageSearchTerm: parsed.imageSearchTerm || word1
          };
        }
      } catch (parseError) {
        console.error('Failed to parse AI response as JSON:', parseError);
      }
      
      // Fallback: try to extract from text
      const nameMatch = content.match(/name['":\s]*([^",\n]+)/i);
      const tickerMatch = content.match(/ticker['":\s]*([^",\n]+)/i);
      const descMatch = content.match(/description['":\s]*([^"]+)/i);
      const imageMatch = content.match(/imageSearchTerm['":\s]*([^",\n]+)/i);
      
      return {
        name: nameMatch?.[1]?.trim() || `${word1}${word2}Coin`,
        ticker: tickerMatch?.[1]?.trim().toUpperCase() || `${word1.slice(0,2)}${word2.slice(0,2)}`.toUpperCase(),
        description: descMatch?.[1]?.trim() || `The ultimate fusion of ${word1} and ${word2} energy in memecoin form.`,
        imageSearchTerm: imageMatch?.[1]?.trim() || word1
      };
    }
    
    throw new Error('No valid response from AI');
  } catch (error) {
    console.error('Error generating memecoin with AI:', error);
    
    // Fallback generation
    return {
      name: `${word1}${word2}Coin`,
      ticker: `${word1.slice(0,2)}${word2.slice(0,2)}`.toUpperCase(),
      description: `The ultimate fusion of ${word1} and ${word2} energy. This AI-generated memecoin represents the perfect combination of trending crypto culture.`,
      imageSearchTerm: word1
    };
  }
}