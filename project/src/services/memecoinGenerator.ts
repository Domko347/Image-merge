import { generateMemecoinWithAI } from './openRouterApi';

const MEME_THEMES = [
  'Doge', 'Pepe', 'Chad', 'Wojak', 'Cat', 'Frog', 'Rocket', 'Moon', 'Diamond',
  'Ape', 'Lion', 'Bull', 'Bear', 'Robot', 'Alien', 'Unicorn', 'Dragon', 'Phoenix'
];

const NAME_PREFIXES = [
  'Moon', 'Diamond', 'Giga', 'Ultra', 'Mega', 'Super', 'Hyper', 'Turbo',
  'Alpha', 'Beta', 'Gamma', 'Delta', 'Omega', 'Prime', 'Elite', 'Pro',
  'Max', 'Neo', 'Cyber', 'Meta', 'Quantum', 'Cosmic', 'Stellar', 'Galactic'
];

const NAME_SUFFIXES = [
  'Coin', 'Token', 'Inu', 'Doge', 'Cat', 'Pepe', 'Chad', 'Ape',
  'Moon', 'Rocket', 'Diamond', 'Gold', 'Silver', 'Platinum', 'Elite',
  'Pro', 'Max', 'Ultra', 'Supreme', 'Prime', 'X', 'AI', 'Bot', 'Verse'
];

const DESCRIPTIONS = [
  "The ultimate fusion of {theme} energy and diamond hands mentality. This memecoin represents the peak of {word} culture.",
  "Built for true {word} believers who never sell and always HODL. Features anti-dump mechanics and community governance.",
  "The {theme} memecoin that combines viral memes with serious tokenomics. Designed for those who understand {word} is the way.",
  "Revolutionary {theme} token powered by pure {word} energy. Join the movement that's taking crypto to the moon.",
  "Premium {theme} memecoin for elite traders who live and breathe {word}. This is more than a token - it's a lifestyle.",
  "The {theme} coin that represents everything {word} stands for. Built by the community, for the community.",
  "Next-generation {theme} token with built-in {word} mechanics. Prepare for astronomical gains and legendary memes.",
  "The most based {theme} memecoin in existence. If you don't understand {word}, you don't deserve this token."
];

export interface GeneratedMemecoin {
  name: string;
  ticker: string;
  description: string;
  theme: string;
  trendingWord: string;
}

export async function generateMemecoin(trendingWords: string[]): Promise<GeneratedMemecoin & { word1: string; word2: string }> {
  // Pick 2 random words from the current 8 trending words
  const availableWords = trendingWords.length >= 2 ? trendingWords : ['HODL', 'Moon', 'Diamond', 'Pepe', 'Doge', 'Rocket', 'Bull', 'Ape'];
  
  // Shuffle and pick 2 different words
  const shuffled = [...availableWords].sort(() => 0.5 - Math.random());
  const word1 = shuffled[0];
  const word2 = shuffled[1] !== word1 ? shuffled[1] : shuffled[2] || 'Coin';
  
  console.log(`Generating memecoin from trending words: "${word1}" + "${word2}"`);
  
  // Use AI to generate the memecoin concept
  const aiGenerated = await generateMemecoinWithAI(word1, word2);
  
  return {
    name: aiGenerated.name,
    ticker: aiGenerated.ticker,
    description: aiGenerated.description,
    theme: word1, // Use first word as theme
    trendingWord: `${word1} + ${word2}`, // Show both words used
    word1,
    word2
  };
}

function generateTicker(prefix: string, theme: string, suffix: string): string {
  const options = [
    `${prefix.slice(0, 2).toUpperCase()}${theme.slice(0, 2).toUpperCase()}`,
    `${theme.slice(0, 3).toUpperCase()}${suffix.toString().slice(0, 2).toUpperCase()}`,
    `${prefix.slice(0, 1).toUpperCase()}${theme.toUpperCase()}`,
    `${theme.toUpperCase()}${suffix.toString().slice(0, 1).toUpperCase()}`,
    `${prefix.slice(0, 3).toUpperCase()}${theme.slice(-1).toUpperCase()}`,
    `${theme.slice(0, 4).toUpperCase()}`
  ];
  
  return options[Math.floor(Math.random() * options.length)];
}