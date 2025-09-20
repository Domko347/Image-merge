export interface TrendingCategory {
  category: string;
  count: number;
  percentage: string;
  trend: string;
  trendEmoji: string;
}

export interface VolumeData {
  tradeCount: string;
  coinCount: string;
  buyCount: string;
  sellCount: string;
  totalVolume: string;
  buyVolume: string;
  sellVolume: string;
  kothReachedCount: string;
  fullBondCount: string;
}

export interface TrendingData {
  words: string[];
  timestamp: number;
  meta: {
    coinCount: number;
    categories: TrendingCategory[];
  };
  volume: VolumeData;
}

// Predefined word pools
const FUNNY_WORDS = [
  'Boner', 'Fart', 'Poop', 'Burp', 'Sneeze', 'Hiccup', 'Yeet', 'Bruh', 
  'Sus', 'Cringe', 'Simp', 'Chad', 'Karen', 'Boomer', 'Zoomer', 'Salty',
  'Thicc', 'Smol', 'Chonk', 'Bonk', 'Stonks', 'Hodl', 'Rekt', 'Noob'
];

const MEMECOIN_WORDS = [
  'Trump', 'Biden', 'Elon', 'Doge', 'Pepe', 'Cat', 'Inu', 'Shiba',
  'Moon', 'Rocket', 'Diamond', 'Hands', 'Ape', 'Bull', 'Bear', 'Pump',
  'Dump', 'Lambo', 'Wagmi', 'Ngmi', 'Fud', 'Fomo', 'Cope', 'Seethe'
];

const COMMUNITY_WORDS = [
  'Community', 'Squad', 'Gang', 'Crew', 'Tribe', 'Army', 'Legion', 'Cult',
  'Based', 'Cringe', 'Gigachad', 'Sigma', 'Alpha', 'Beta', 'Omega', 'Elite',
  'Pro', 'Noob', 'Veteran', 'Legend', 'King', 'Queen', 'Boss', 'Chief'
];

// Generate random trending data for each hour
function generateHourlyWords(hour: number): string[] {
  // Use hour as seed for consistent results across all users
  const seed = hour * 12345;
  
  // Simple seeded random function
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };
  
  const allWords = [...FUNNY_WORDS, ...MEMECOIN_WORDS, ...COMMUNITY_WORDS];
  const selectedWords: string[] = [];
  
  // Select 10 unique words using seeded randomization
  for (let i = 0; i < 10; i++) {
    let wordIndex;
    let attempts = 0;
    do {
      wordIndex = Math.floor(seededRandom(seed + i + attempts * 100) * allWords.length);
      attempts++;
    } while (selectedWords.includes(allWords[wordIndex]) && attempts < 50);
    
    selectedWords.push(allWords[wordIndex]);
  }
  
  return selectedWords;
}

// Generate mock volume data
function generateMockVolumeData(): VolumeData {
  const trends = ['📈', '📉'];
  const getRandomTrend = () => trends[Math.floor(Math.random() * trends.length)];
  const getRandomPercentage = () => (Math.random() * 16 - 8).toFixed(2); // -8% to +8%
  
  // Generate realistic base volumes (20k-40k SOL range)
  const totalVolume = Math.random() * 20000 + 20000; // 20k-40k SOL
  const buyVolume = totalVolume * (0.45 + Math.random() * 0.1); // 45-55% of total
  const sellVolume = totalVolume - buyVolume;
  
  return {
    tradeCount: `${(Math.random() * 50000 + 100000).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`,
    coinCount: `${(Math.random() * 800 + 1000).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`,
    buyCount: `${(Math.random() * 30000 + 40000).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`,
    sellCount: `${(Math.random() * 40000 + 50000).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`,
    totalVolume: `${totalVolume.toFixed(2)} SOL (${getRandomPercentage()}%) ${getRandomTrend()}`,
    buyVolume: `${buyVolume.toFixed(2)} SOL (${getRandomPercentage()}%) ${getRandomTrend()}`,
    sellVolume: `${sellVolume.toFixed(2)} SOL (${getRandomPercentage()}%) ${getRandomTrend()}`,
    kothReachedCount: `${(Math.random() * 40 + 20).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`,
    fullBondCount: `${(Math.random() * 20 + 10).toFixed(0)} (${getRandomPercentage()}%) ${getRandomTrend()}`
  };
}

export async function fetchTrendingData(): Promise<TrendingData> {
  try {
    // Get current hour (0-23)
    const currentHour = new Date().getHours();
    
    console.log(`Generating trending words for hour: ${currentHour}`);
    
    // Generate words for this hour
    const words = generateHourlyWords(currentHour);
    
    // Create categories from exactly the same 8 words shown in trending display
    const trendingWords = words.slice(0, 8);
    const categories: TrendingCategory[] = trendingWords.map((word, index) => {
      const trends = ['+', '-'];
      const emojis = ['📈', '📉'];
      const trendDirection = Math.random() > 0.6 ? 0 : 1; // 60% chance of positive trend
      
      return {
        category: word.toLowerCase(),
        count: Math.floor(Math.random() * 1000 + 100),
        percentage: (Math.random() * 15 + 5).toFixed(1),
        trend: `${trends[trendDirection]}${(Math.random() * 10 + 1).toFixed(2)}%`,
        trendEmoji: emojis[trendDirection]
      };
    });
    
    const volumeData = generateMockVolumeData();
    
    console.log('Generated volume data:', volumeData);
    
    return {
      words: trendingWords,
      timestamp: Date.now(),
      meta: {
        coinCount: Math.floor(Math.random() * 5000 + 1000),
        categories: categories
      },
      volume: volumeData
    };
  } catch (error) {
    console.error('Error generating trending data:', error);
    
    // Fallback data
    const fallbackWords = ['Trump', 'Doge', 'Pepe', 'Moon', 'Diamond', 'Ape', 'Bull', 'Pump', 'Community', 'Based'];
    
    return {
      words: fallbackWords,
      timestamp: Date.now(),
      meta: {
        coinCount: 2500,
        categories: fallbackWords.map((word, index) => ({
          category: word.toLowerCase(),
          count: Math.floor(Math.random() * 500 + 50),
          percentage: (Math.random() * 10 + 2).toFixed(1),
          trend: '+5.2%',
          trendEmoji: '📈'
        }))
      },
      volume: {
        tradeCount: "125000 (+2.5%) 📈",
        coinCount: "1500 (-5.2%) 📉",
        buyCount: "50000 (+1.8%) 📈",
        sellCount: "75000 (+3.1%) 📈",
        totalVolume: "45000.50 SOL (+1.2%) 📈",
        buyVolume: "22000.25 SOL (+1.5%) 📈",
        sellVolume: "23000.25 SOL (+0.9%) 📈",
        kothReachedCount: "25 (+8.7%) 📈",
        fullBondCount: "12 (+20.0%) 📈"
      }
    };
  }
}