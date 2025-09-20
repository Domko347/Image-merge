import React, { useState, useEffect } from 'react';
import { Zap, TrendingUp, Sparkles, Shield, Clock, Users, Star, Rocket, Coins, Brain, BarChart3, Activity, Upload, Image as ImageIcon } from 'lucide-react';
import { generateMemecoin, GeneratedMemecoin } from './services/memecoinGenerator';
import { mergeImagesWithReplicate } from './services/replicateImageMerger';
import { fetchTrendingData, TrendingData } from './services/trendingApi';

function App() {
  const [currentWords, setCurrentWords] = useState<string[]>([]);
  const [trendingData, setTrendingData] = useState<TrendingData | null>(null);
  const [generatedCoin, setGeneratedCoin] = useState<(GeneratedMemecoin & { word1: string; word2: string }) | null>(null);
  const [finalCoin, setFinalCoin] = useState<GeneratedMemecoin | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [uploadedImage1, setUploadedImage1] = useState<string | null>(null);
  const [uploadedImage2, setUploadedImage2] = useState<string | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [countdown, setCountdown] = useState<string>('');

  useEffect(() => {
    // Generate trending data and update hourly at the top of each hour
    const updateWords = () => {
      fetchTrendingData().then((data) => {
        setTrendingData(data);
        const shuffled = [...data.words].sort(() => 0.5 - Math.random());
        setCurrentWords(shuffled.slice(0, 8));
      }).catch((error) => {
        console.error('Failed to fetch trending data:', error);
      });
    };

    // Initial load
    updateWords();
    
    // Calculate time until next hour
    const now = new Date();
    const nextHour = new Date(now);
    nextHour.setHours(now.getHours() + 1, 0, 0, 0); // Next hour at :00 minutes
    const timeUntilNextHour = nextHour.getTime() - now.getTime();
    
    // Set timeout for next hour, then interval for every hour after
    const timeoutId = setTimeout(() => {
      updateWords();
      const intervalId = setInterval(updateWords, 3600000); // Every hour
      
      // Store interval ID for cleanup
      return () => clearInterval(intervalId);
    }, timeUntilNextHour);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    // Update countdown every second
    const updateCountdown = () => {
      const now = new Date();
      const nextHour = new Date(now);
      nextHour.setHours(now.getHours() + 1, 0, 0, 0);
      const timeLeft = nextHour.getTime() - now.getTime();
      
      const minutes = Math.floor(timeLeft / (1000 * 60));
      const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
      
      setCountdown(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Animate through trending words
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % Math.max(currentWords.length, 1));
    }, 2000);

    return () => clearInterval(interval);
  }, [currentWords]);

  const handleGenerateMemecoin = async () => {
    setIsGenerating(true);
    
    try {
      const coin = await generateMemecoin(currentWords.length > 0 ? currentWords : ['HODL', 'Moon', 'Diamond']);
      setGeneratedCoin(coin);
      setFinalCoin(null);
      setUploadedImage1(null);
      setUploadedImage2(null);
    } catch (error) {
      console.error('Error generating memecoin:', error);
      // Fallback to a simple generated coin if API fails
      setGeneratedCoin({
        name: 'MoonPepe Supreme',
        ticker: 'MPEPE',
        description: 'The ultimate fusion of lunar aspirations and meme culture. This AI-generated memecoin represents the peak of diamond hands mentality.',
        theme: 'Pepe',
        trendingWord: currentWords.length > 0 ? currentWords[0] : 'HODL',
        word1: 'Moon',
        word2: 'Pepe'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = (file: File, imageNumber: 1 | 2) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (imageNumber === 1) {
        setUploadedImage1(base64);
      } else {
        setUploadedImage2(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMergeImages = async () => {
    if (!generatedCoin || !uploadedImage1 || !uploadedImage2) return;
    
    setIsMerging(true);
    try {
      const mergeResult = await mergeImagesWithReplicate(
        uploadedImage1,
        uploadedImage2,
        generatedCoin.word1,
        generatedCoin.word2
      );
      
      setFinalCoin({
        name: generatedCoin.name,
        ticker: generatedCoin.ticker,
        description: generatedCoin.description,
        image: mergeResult.mergedImageUrl,
        theme: generatedCoin.theme,
        trendingWord: generatedCoin.trendingWord
      });
    } catch (error) {
      console.error('Error merging images:', error);
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20"></div>
        <nav className="relative z-10 container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-yellow-400" />
              <span className="text-2xl font-bold text-white">MemeGen AI</span>
            </div>
            <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-full font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105">
              Launch App
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent">
            AI Memecoin Generator
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Generate viral memecoins powered by AI. From trending crypto words to complete token concepts - create the next big thing in seconds.
          </p>
          
          {/* Trending Words Ticker */}
          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-6 mb-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <TrendingUp className="h-6 w-6 text-green-400" />
              <span className="text-lg font-semibold text-white">Trending Now</span>
              {countdown && (
                <span className="text-sm text-gray-400 flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>Next update: {countdown}</span>
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-4 mb-4">
              {currentWords.slice(0, 4).map((word, index) => (
                <div
                  key={word}
                  className={`bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-lg p-3 text-center transition-all duration-500 ${
                    index === wordIndex ? 'scale-110 shadow-lg shadow-purple-500/50' : 'scale-100'
                  }`}
                >
                  <span className="text-white font-semibold">{word}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-4">
              {currentWords.slice(4, 8).map((word, index) => (
                <div
                  key={word}
                  className={`bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-lg p-3 text-center transition-all duration-500 ${
                    index + 4 === wordIndex ? 'scale-110 shadow-lg shadow-purple-500/50' : 'scale-100'
                  }`}
                >
                  <span className="text-white font-semibold">{word}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Market Data */}
          {trendingData && (
            <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-6xl mx-auto">
              {/* Categories */}
              <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
                <div className="flex items-center space-x-2 mb-4">
                  <BarChart3 className="h-5 w-5 text-purple-400" />
                  <h3 className="text-lg font-semibold text-white">Top Categories</h3>
                  <span className="text-sm text-gray-400">({trendingData.meta.coinCount} coins)</span>
                </div>
                <div className="space-y-2">
                  {trendingData.meta.categories.slice(0, 8).map((category, index) => (
                    <div key={category.category} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-400">#{index + 1}</span>
                        <span className="text-white font-medium capitalize">{category.category}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-300">{category.count}</span>
                        <span className="text-xs text-gray-400">({category.percentage}%)</span>
                        <span className={`text-xs flex items-center ${category.trend.includes('+') ? 'text-green-400' : 'text-red-400'}`}>
                          {category.trend} <span className="ml-1">{category.trendEmoji}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trading Volume */}
              <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
                <div className="flex items-center space-x-2 mb-4">
                  <Activity className="h-5 w-5 text-green-400" />
                  <h3 className="text-lg font-semibold text-white">Trading Volume</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Total</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.totalVolume.split(' ')[0]} {trendingData.volume.totalVolume.split(' ')[1]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Buy</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.buyVolume.split(' ')[0]} {trendingData.volume.buyVolume.split(' ')[1]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Sell</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.sellVolume.split(' ')[0]} {trendingData.volume.sellVolume.split(' ')[1]}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-600">
                    <span className="text-gray-300 text-xs">Trend</span>
                    <span className={`text-xs ${trendingData.volume.totalVolume.includes('+') ? 'text-green-400' : 'text-red-400'}`}>
                      {trendingData.volume.totalVolume.match(/\([^)]+\)/)?.[0]} {trendingData.volume.totalVolume.match(/📈|📉/)?.[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trading Activity */}
              <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
                <div className="flex items-center space-x-2 mb-4">
                  <Coins className="h-5 w-5 text-yellow-400" />
                  <h3 className="text-lg font-semibold text-white">Activity</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Trades</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.tradeCount.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Buy Count</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.buyCount.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Sell Count</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.sellCount.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">New Coins</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.coinCount.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">KOTH</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.kothReachedCount.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Full Bonds</span>
                    <span className="text-white font-mono text-xs">{trendingData.volume.fullBondCount.split(' ')[0]}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerateMemecoin}
            disabled={isGenerating}
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold py-4 px-8 rounded-2xl text-xl hover:from-yellow-500 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-500/50"
          >
            {isGenerating ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-black"></div>
                <span>Generating AI Memecoin...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Sparkles className="h-6 w-6" />
                <span>Generate Memecoin</span>
              </div>
            )}
          </button>
        </div>

        {/* Generated Coin Display */}
        {generatedCoin && (
          <div className="max-w-4xl mx-auto bg-black/30 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/30 animate-fade-in">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white mb-2">{generatedCoin.name}</h3>
              <div className="text-yellow-400 text-lg font-mono mb-4">${generatedCoin.ticker}</div>
              <p className="text-gray-300 text-lg leading-relaxed">{generatedCoin.description}</p>
            </div>
            
            {/* Image Upload Section */}
            <div className="mt-8 border-t border-gray-600 pt-8">
              <div className="text-center mb-6">
                <h4 className="text-2xl font-bold text-white mb-2">Create Your Logo</h4>
                <p className="text-gray-300">
                  Find an image of <span className="text-yellow-400 font-semibold">{generatedCoin.word1}</span> and <span className="text-yellow-400 font-semibold">{generatedCoin.word2}</span> that you would like to fuse for this coin idea.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Image 1 Upload */}
                <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-600">
                  <h5 className="text-lg font-semibold text-white mb-4 text-center">
                    Image of {generatedCoin.word1}
                  </h5>
                  {uploadedImage1 ? (
                    <div className="text-center">
                      <img
                        src={uploadedImage1}
                        alt={generatedCoin.word1}
                        className="w-32 h-32 mx-auto rounded-lg object-cover border-2 border-purple-400 mb-4"
                      />
                      <button
                        onClick={() => setUploadedImage1(null)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 1);
                        }}
                      />
                      <div className="border-2 border-dashed border-gray-500 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-300">Click to upload image</p>
                        <p className="text-gray-500 text-sm mt-2">PNG, JPG up to 10MB</p>
                      </div>
                    </label>
                  )}
                </div>
                
                {/* Image 2 Upload */}
                <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-600">
                  <h5 className="text-lg font-semibold text-white mb-4 text-center">
                    Image of {generatedCoin.word2}
                  </h5>
                  {uploadedImage2 ? (
                    <div className="text-center">
                      <img
                        src={uploadedImage2}
                        alt={generatedCoin.word2}
                        className="w-32 h-32 mx-auto rounded-lg object-cover border-2 border-purple-400 mb-4"
                      />
                      <button
                        onClick={() => setUploadedImage2(null)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 2);
                        }}
                      />
                      <div className="border-2 border-dashed border-gray-500 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-300">Click to upload image</p>
                        <p className="text-gray-500 text-sm mt-2">PNG, JPG up to 10MB</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>
              
              {/* Merge Button */}
              {uploadedImage1 && uploadedImage2 && (
                <div className="text-center">
                  <button
                    onClick={handleMergeImages}
                    disabled={isMerging}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-2xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isMerging ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Merging Images...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <ImageIcon className="h-5 w-5" />
                        <span>Merge Images</span>
                      </div>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Final Merged Coin Display */}
        {finalCoin && (
          <div className="max-w-2xl mx-auto bg-black/30 backdrop-blur-sm rounded-3xl p-8 border border-green-500/30 animate-fade-in mt-8">
            <div className="text-center mb-6">
              <img
                src={finalCoin.image}
                alt={finalCoin.name}
                className="w-40 h-40 mx-auto rounded-full border-4 border-green-400 shadow-lg shadow-green-400/50"
              />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white mb-2">{finalCoin.name}</h3>
              <div className="text-green-400 text-lg font-mono mb-4">${finalCoin.ticker}</div>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">{finalCoin.description}</p>
              <div className="bg-green-900/30 rounded-lg p-4">
                <p className="text-green-300 font-semibold">🎉 Your memecoin logo is ready!</p>
                <p className="text-gray-300 text-sm mt-2">This unique design was created by merging your uploaded images using AI.</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-6">Features</h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Everything you need to create, launch, and promote your memecoin empire
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Brain className="h-12 w-12 text-purple-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">AI-Powered Generation</h3>
            <p className="text-gray-300">Advanced AI algorithms analyze trending topics and generate unique memecoin concepts with viral potential.</p>
          </div>

          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Clock className="h-12 w-12 text-blue-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Real-Time Trends</h3>
            <p className="text-gray-300">Stay ahead with hourly updates on trending crypto words, memes, and market sentiment.</p>
          </div>

          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Rocket className="h-12 w-12 text-green-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Instant Launch</h3>
            <p className="text-gray-300">Generate complete token packages including names, tickers, descriptions, and artwork in seconds.</p>
          </div>

          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Shield className="h-12 w-12 text-yellow-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Smart Contracts</h3>
            <p className="text-gray-300">Pre-audited, secure smart contract templates optimized for memecoins and community tokens.</p>
          </div>

          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Users className="h-12 w-12 text-pink-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Community Tools</h3>
            <p className="text-gray-300">Built-in tools for community building, governance, and viral marketing campaigns.</p>
          </div>

          <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105">
            <Coins className="h-12 w-12 text-orange-400 mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Multi-Chain Support</h3>
            <p className="text-gray-300">Deploy on Ethereum, BSC, Polygon, Solana, and other popular blockchain networks.</p>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-6">Why Choose MemeGen AI?</h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Join thousands of successful memecoin creators who trust our platform
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-full p-3 flex-shrink-0">
                <Star className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Proven Success Rate</h3>
                <p className="text-gray-300">Over 10,000 memecoins generated with 85% achieving initial trading volume within 24 hours.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-full p-3 flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Market Intelligence</h3>
                <p className="text-gray-300">Our AI analyzes millions of data points from social media, trading patterns, and meme trends.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-r from-yellow-600 to-orange-600 rounded-full p-3 flex-shrink-0">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">Lightning Fast</h3>
                <p className="text-gray-300">From idea to deployed token in under 5 minutes. No coding experience required.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 rounded-full p-3 flex-shrink-0">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">24/7 Support</h3>
                <p className="text-gray-300">Dedicated community and technical support to help your memecoin succeed.</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-3xl p-8 backdrop-blur-sm border border-purple-500/30">
            <div className="text-center">
              <div className="text-6xl font-bold text-transparent bg-gradient-to-r from-yellow-400 to-pink-500 bg-clip-text mb-4">
                50,000+
              </div>
              <p className="text-2xl text-white font-semibold mb-2">Memecoins Created</p>
              <p className="text-gray-300 mb-8">Join the largest memecoin generation community</p>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Success Rate</span>
                  <span className="text-green-400 font-bold">85%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Average Launch Time</span>
                  <span className="text-blue-400 font-bold">3.2 min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Community Size</span>
                  <span className="text-purple-400 font-bold">100K+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-3xl p-16 text-center backdrop-blur-sm border border-purple-500/30">
          <h2 className="text-5xl font-bold text-white mb-6">Ready to Create Your Memecoin?</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join the memecoin revolution. Generate your viral token concept in seconds with AI.
          </p>
          <button
            onClick={handleGenerateMemecoin}
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold py-4 px-12 rounded-2xl text-xl hover:from-yellow-500 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-yellow-500/50"
          >
            Start Generating Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-12">
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Zap className="h-6 w-6 text-yellow-400" />
              <span className="text-xl font-bold text-white">MemeGen AI</span>
            </div>
            <p className="text-gray-400">© 2025 MemeGen AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;