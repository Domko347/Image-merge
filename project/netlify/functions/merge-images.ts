import { Handler } from '@netlify/functions';

export const handler: Handler = async (event, context) => {
  // Handle CORS preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const { image1Base64, image2Base64, word1, word2 } = JSON.parse(event.body || '{}');

    if (!image1Base64 || !image2Base64 || !word1 || !word2) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Missing required parameters' }),
      };
    }

    const apiToken = process.env.REPLICATE_API_TOKEN;
    
    if (!apiToken) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Replicate API token not configured' }),
      };
    }

    console.log(`Merging images for words: "${word1}" + "${word2}"`);
    
    // Initial request to start the prediction
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: "db2c826b6a7215fd31695acb73b5b2c91a077f88a2a264c003745e62901e2867",
        input: {
          image_1: image1Base64,
          image_2: image2Base64,
          prompt: `Create a professional memecoin logo by fusing ${word1} and ${word2}. Make it look like a cryptocurrency token logo with clean, modern design.`
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Replicate API error: ${response.status} - ${errorText}`);
      return {
        statusCode: response.status,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: `Replicate API error: ${response.status}` }),
      };
    }

    let prediction = await response.json();
    console.log('Replicate prediction created:', prediction.id);

    // Poll for the result
    while (prediction.status !== "succeeded" && prediction.status !== "failed") {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const pollResponse = await fetch(prediction.urls.get, {
        headers: {
          'Authorization': `Token ${apiToken}`,
        },
      });
      
      if (!pollResponse.ok) {
        return {
          statusCode: pollResponse.status,
          headers: {
            'Access-Control-Allow-Origin': '*',
          },
          body: JSON.stringify({ error: `Failed to poll prediction: ${pollResponse.status}` }),
        };
      }
      
      prediction = await pollResponse.json();
      console.log(`Prediction status: ${prediction.status}`);
    }

    if (prediction.status === "succeeded") {
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mergedImageUrl: prediction.output,
          word1,
          word2
        }),
      };
    } else {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: `Prediction failed: ${prediction.error}` }),
      };
    }
  } catch (error) {
    console.error('Error in merge-images function:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};