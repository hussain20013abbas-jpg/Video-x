/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  MessageSquare, 
  Video, 
  Image as ImageIcon, 
  Zap, 
  Gift, 
  Search, 
  Send, 
  Loader2, 
  Sparkles, 
  Cpu, 
  Github,
  Youtube,
  Menu,
  X,
  Copy,
  Check,
  Terminal,
  Upload,
  Play,
  Maximize,
  Layout,
  History,
  Trash2,
  User,
  Volume2,
  Settings,
  ChevronLeft,
  Maximize2,
  Paperclip,
  ArrowUp,
  LogOut,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Toaster, toast } from 'sonner';
import { cn } from './lib/utils';
import { 
  chatWithAI, 
  generateImage, 
  generateVideo, 
  getOperationStatus, 
  generatePrompt, 
  animateImageToVideo,
  generateSpeech,
  searchYouTube,
  downloadVideo
} from './services/ai';

type Tab = 'chat' | 'video' | 'animate' | 'image' | 'prompt' | 'youtube' | 'redeem' | 'history' | 'tts' | 'builder';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function App() {
  // Auth & Profile State
  const [user, setUser] = useState<{ 
    name: string; 
    email: string; 
    credits: number; 
    isPro: boolean;
    createdAt: string;
    lastLogin: string;
    creditUsageHistory: { date: string; usage: number }[];
  } | null>(null);
  const [showLogin, setShowLogin] = useState(true);

  // Chat State
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Video State
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoStatus, setVideoStatus] = useState<string>('');
  const [videoResolution, setVideoResolution] = useState<'720p' | '1080p'>('720p');

  // Image State
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">("1:1");

  // Animate State
  const [animatePrompt, setAnimatePrompt] = useState('');
  const [animateImage, setAnimateImage] = useState<string | null>(null);
  const [isAnimateLoading, setIsAnimateLoading] = useState(false);
  const [animateVideoUrl, setAnimateVideoUrl] = useState<string | null>(null);

  // YouTube State
  const [youtubeQuery, setYoutubeQuery] = useState('');
  const [youtubeResults, setYoutubeResults] = useState<string>('');
  const [isYoutubeLoading, setIsYoutubeLoading] = useState(false);

  // Prompt Generator State
  const [promptInput, setPromptInput] = useState('');
  const [promptType, setPromptType] = useState<'image' | 'video' | 'chat'>('image');
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [isPromptLoading, setIsPromptLoading] = useState(false);

  // TTS State
  const [ttsText, setTtsText] = useState('');
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [ttsVoice, setTtsVoice] = useState<'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'>('Kore');
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);

  // UI State
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  // Builder State
  const [builderInput, setBuilderInput] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isBuilderLoading, setIsBuilderLoading] = useState(false);

  // History State
  const [history, setHistory] = useState<any[]>([]);

  // Redeem State
  const [redeemInput, setRedeemInput] = useState('');
  const [redeemCodes, setRedeemCodes] = useState([
    { code: 'NANO-2026-BANA', type: 'Premium ID', status: 'Valid', reward: 500 },
    { code: 'AI-WORLD-CLASS', type: 'Video Credits', status: 'Valid', reward: 1000 },
    { code: 'FREE-ID-99', type: 'Game ID', status: 'Claimed', reward: 0 },
    { code: 'YOUTUBE-SEARCH-PRO', type: 'Search Key', status: 'Valid', reward: 250 },
    { code: 'NANO-ULTRA', type: 'Ultra Credits', status: 'Valid', reward: 5000 },
    { code: 'BETA-TESTER', type: 'Badge', status: 'Valid', reward: 100 },
  ]);

  const voices: ('Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr')[] = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];

  // Persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('nano_user');
    const savedHistory = localStorage.getItem('nano_history');
    const savedCodes = localStorage.getItem('nano_codes');
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser({ ...parsedUser, lastLogin: new Date().toISOString() });
      setShowLogin(false);
    }
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedCodes) setRedeemCodes(JSON.parse(savedCodes));
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('nano_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('nano_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('nano_codes', JSON.stringify(redeemCodes));
  }, [redeemCodes]);

  const addToHistory = (item: any) => {
    setHistory(prev => [item, ...prev].slice(0, 50));
  };

  const recordUsage = (amount: number) => {
    if (!user) return;
    const today = new Date().toLocaleDateString();
    const history = [...(user.creditUsageHistory || [])];
    const todayIndex = history.findIndex(h => h.date === today);

    if (todayIndex > -1) {
      history[todayIndex].usage += amount;
    } else {
      history.push({ date: today, usage: amount });
    }

    // Keep only last 7 days
    const recentHistory = history.slice(-7);

    setUser(prev => prev ? {
      ...prev,
      credits: Math.max(0, prev.credits - amount),
      creditUsageHistory: recentHistory
    } : null);
  };

  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
    if (!isFocusMode) {
      setIsSidebarCollapsed(true);
      toast.info('Focus Mode Active: Immersive Neural Interface');
    } else {
      setIsSidebarCollapsed(false);
      toast.info('Standard Mode Restored');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setShowLogin(true);
    localStorage.removeItem('nano_user');
    toast.success('Neural Session Terminated');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    
    if (name && email) {
      const now = new Date().toISOString();
      const newUser = { 
        name, 
        email, 
        credits: 0, 
        isPro: false,
        createdAt: now,
        lastLogin: now,
        creditUsageHistory: []
      };
      setUser(newUser);
      setShowLogin(false);
      toast.info(`Welcome, ${name}. Pro subscription required to access neural tools.`);
    }
  };

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    const codeObj = redeemCodes.find(c => c.code.toUpperCase() === redeemInput.toUpperCase() && c.status === 'Valid');
    
    if (codeObj) {
      if (!user) return;
      
      const updatedUser = { ...user, credits: user.credits + codeObj.reward };
      if (['NANO-2026-BANA', 'NANO-ULTRA', 'AI-WORLD-CLASS', 'BETA-TESTER'].includes(codeObj.code.toUpperCase())) {
        updatedUser.isPro = true;
      }
      
      setUser(updatedUser);
      setRedeemCodes(prev => prev.map(c => c.code.toUpperCase() === redeemInput.toUpperCase() ? { ...c, status: 'Claimed' } : c));
      setRedeemInput('');
      toast.success(`Subscription activated! +${codeObj.reward} Neural Credits`);
    } else {
      toast.error('Invalid or expired subscription key');
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleChat = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Neural Chat');
      setActiveTab('redeem');
      return;
    }
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
      const historyPayload = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      const response = await chatWithAI(userMsg, historyPayload);
      const aiText = response.text || 'No response';
      setMessages(prev => [...prev, { role: 'model', content: aiText }]);
      addToHistory({ type: 'chat', query: userMsg, response: aiText, timestamp: new Date().toISOString() });
      recordUsage(1); // Chat costs 1 credit
    } catch (error) {
      toast.error('Failed to chat with AI');
      console.error(error);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleVideoGen = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Video Synthesis');
      setActiveTab('redeem');
      return;
    }
    if (!videoPrompt.trim() || isVideoLoading) return;
    setIsVideoLoading(true);
    setVideoStatus('Initializing generation...');
    
    try {
      let operation = await generateVideo(videoPrompt, videoResolution);
      setVideoStatus('Generating video (this may take a few minutes)...');

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await getOperationStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setVideoStatus('Downloading video asset...');
        const localUrl = await downloadVideo(downloadLink);
        setVideoUrl(localUrl);
        addToHistory({ type: 'video', prompt: videoPrompt, url: localUrl, timestamp: new Date().toISOString() });
        recordUsage(50); // Video costs 50 credits
        toast.success('Video generated successfully!');
      }
    } catch (error) {
      toast.error('Video generation failed');
      console.error(error);
    } finally {
      setIsVideoLoading(false);
      setVideoStatus('');
    }
  };

  const handleImageGen = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Neural Image Lab');
      setActiveTab('redeem');
      return;
    }
    if (!imagePrompt.trim() || isImageLoading) return;
    setIsImageLoading(true);
    try {
      const url = await generateImage(imagePrompt, aspectRatio);
      setImageUrl(url);
      addToHistory({ type: 'image', prompt: imagePrompt, url, timestamp: new Date().toISOString() });
      recordUsage(10); // Image costs 10 credits
      toast.success('Image generated!');
    } catch (error) {
      toast.error('Image generation failed');
      console.error(error);
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleAnimate = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Kinetic Synthesis');
      setActiveTab('redeem');
      return;
    }
    if (!animateImage || isAnimateLoading) return;
    setIsAnimateLoading(true);
    try {
      const base64Data = animateImage.split(',')[1];
      const mimeType = animateImage.split(';')[0].split(':')[1];
      
      let operation = await animateImageToVideo(animatePrompt || "Animate this image", base64Data, mimeType, videoResolution);
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await getOperationStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const localUrl = await downloadVideo(downloadLink);
        setAnimateVideoUrl(localUrl);
        addToHistory({ type: 'animation', prompt: animatePrompt, url: localUrl, timestamp: new Date().toISOString() });
        recordUsage(40); // Animation costs 40 credits
        toast.success('Animation complete!');
      }
    } catch (error) {
      toast.error('Animation failed');
      console.error(error);
    } finally {
      setIsAnimateLoading(false);
    }
  };

  const handleYoutubeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.isPro) {
      toast.error('Pro subscription required to access YouTube Search');
      setActiveTab('redeem');
      return;
    }
    if (!youtubeQuery.trim() || isYoutubeLoading) return;
    setIsYoutubeLoading(true);
    try {
      const results = await searchYouTube(youtubeQuery);
      setYoutubeResults(results || 'No results found');
      recordUsage(5); // Search costs 5 credits
      toast.success('Neural Search Complete');
    } catch (error) {
      toast.error('YouTube search failed');
      console.error(error);
    } finally {
      setIsYoutubeLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAnimateImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePromptGen = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Prompt Engineering Lab');
      setActiveTab('redeem');
      return;
    }
    if (!promptInput.trim() || isPromptLoading) return;
    setIsPromptLoading(true);
    try {
      const prompt = await generatePrompt(promptInput, promptType);
      setOptimizedPrompt(prompt || '');
      recordUsage(2); // Prompt optimization costs 2 credits
      toast.success('Prompt engineered!');
    } catch (error) {
      toast.error('Failed to generate prompt');
      console.error(error);
    } finally {
      setIsPromptLoading(false);
    }
  };

  const handleSpeechGen = async (textToSpeak?: string) => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Neural Voice Synthesis');
      setActiveTab('redeem');
      return;
    }
    const text = textToSpeak || ttsText;
    if (!text.trim() || isTtsLoading) return;
    setIsTtsLoading(true);
    try {
      const audioUrl = await generateSpeech(text, ttsVoice);
      setTtsAudioUrl(audioUrl);
      if (!textToSpeak) {
        addToHistory({ type: 'tts', text, url: audioUrl, timestamp: new Date().toISOString() });
        recordUsage(15); // TTS costs 15 credits
      }
      toast.success('Speech generated!');
      
      // Auto play
      const audio = new Audio(audioUrl);
      audio.play();
    } catch (error) {
      toast.error('Failed to generate speech');
      console.error(error);
    } finally {
      setIsTtsLoading(false);
    }
  };

  const handleBuilder = async () => {
    if (!user?.isPro) {
      toast.error('Pro subscription required to access Neural App Builder');
      setActiveTab('redeem');
      return;
    }
    if (!builderInput.trim() || isBuilderLoading) return;
    setIsBuilderLoading(true);
    try {
      const systemInstruction = `You are an expert React and Tailwind CSS developer. 
      Generate a single-file React component based on the user's request. 
      Use only Tailwind CSS for styling. 
      Do not include external dependencies other than standard React hooks. 
      Return ONLY the code block.`;
      
      const response = await chatWithAI(builderInput, [], systemInstruction);
      const code = response.text || '// Failed to generate code';
      
      // Extract code from markdown if present
      const codeMatch = code.match(/```(?:tsx|jsx|javascript|typescript)?\n([\s\S]*?)```/);
      const finalCode = codeMatch ? codeMatch[1] : code;
      
      setGeneratedCode(finalCode);
      addToHistory({ type: 'builder', prompt: builderInput, code: finalCode, timestamp: new Date().toISOString() });
      recordUsage(100); // App building is expensive
      toast.success('Neural App Synthesized!');
    } catch (error) {
      toast.error('App synthesis failed');
      console.error(error);
    } finally {
      setIsBuilderLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="flex h-screen bg-black text-zinc-100 overflow-hidden font-sans selection:bg-neon-green selection:text-black">
      {/* Background Neural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.02]" 
        style={{ 
          backgroundImage: `radial-gradient(circle at 2px 2px, #00FF00 1px, transparent 0)`,
          backgroundSize: '48px 48px' 
        }} 
      />

      <Toaster position="top-center" theme="dark" />

      {/* Login Overlay */}
      {showLogin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md p-10 border border-zinc-800 bg-zinc-900/50 backdrop-blur-2xl shadow-2xl rounded-[3rem]"
          >
            <div className="flex flex-col items-center text-center mb-10 space-y-4">
              <div className="w-20 h-20 bg-neon-green rounded-[2rem] flex items-center justify-center shadow-[0_0_50px_rgba(0,255,0,0.2)]">
                <Cpu className="text-black w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h2 className="text-4xl font-display tracking-tighter text-white uppercase">NeuralOS</h2>
                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.3em]">Identity Verification Required</p>
              </div>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 ml-4 font-mono">Neural ID</label>
                <input 
                  name="name"
                  required
                  className="w-full bg-zinc-950/50 border border-zinc-800 p-5 rounded-2xl focus:border-neon-green/50 outline-none transition-all text-sm placeholder:text-zinc-700"
                  placeholder="Enter Identity Name"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 ml-4 font-mono">Secure Email</label>
                <input 
                  name="email"
                  type="email"
                  required
                  className="w-full bg-zinc-950/50 border border-zinc-800 p-5 rounded-2xl focus:border-neon-green/50 outline-none transition-all text-sm placeholder:text-zinc-700"
                  placeholder="user@neuralos.ai"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-neon-green text-black font-bold py-5 rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all uppercase tracking-widest text-sm mt-4"
              >
                Initialize Neural Link
              </button>
            </form>
          </motion.div>
        </div>
      )}
      
      <div className="flex h-screen w-full overflow-hidden">
        {/* Sidebar */}
        {!isFocusMode && (
          <motion.aside 
            initial={false}
            animate={{ width: isSidebarCollapsed ? '80px' : '280px' }}
            className="h-full bg-zinc-950 border-r border-zinc-900 flex flex-col relative z-50 transition-all duration-300 shrink-0"
          >
            <div className="p-6 flex items-center justify-between">
              {!isSidebarCollapsed && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-neon-green rounded-lg flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-black" />
                  </div>
                  <span className="font-display text-lg uppercase tracking-tight">NeuralOS</span>
                </div>
              )}
              <button 
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="p-2 hover:bg-zinc-900 rounded-lg text-zinc-500 transition-colors"
              >
                {isSidebarCollapsed ? <Layout className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
              {[
                { id: 'chat', icon: MessageSquare, label: 'Neural Chat' },
                { id: 'video', icon: Video, label: 'Video Synthesis' },
                { id: 'animate', icon: Play, label: 'Animate Image' },
                { id: 'image', icon: ImageIcon, label: 'Image Creator' },
                { id: 'prompt', icon: Zap, label: 'Prompt Engineer' },
                { id: 'builder', icon: Layout, label: 'App Builder' },
                { id: 'tts', icon: Volume2, label: 'Text to Speech' },
                { id: 'youtube', icon: Youtube, label: 'YouTube Search' },
                { id: 'history', icon: History, label: 'History' },
                { id: 'redeem', icon: CreditCard, label: 'Subscription' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as Tab)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                    activeTab === item.id 
                      ? 'bg-neon-green text-black font-bold shadow-[0_0_20px_rgba(0,255,0,0.2)]' 
                      : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-black' : 'group-hover:text-neon-green'}`} />
                  {!isSidebarCollapsed && <span className="text-[10px] font-mono uppercase tracking-widest">{item.label}</span>}
                </button>
              ))}
            </nav>

            {!isSidebarCollapsed && user && (
              <div className="p-6 border-t border-zinc-900 space-y-4">
                <button 
                  onClick={toggleFocusMode}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${
                    isFocusMode 
                      ? 'bg-neon-green border-neon-green text-black font-bold' 
                      : 'border-zinc-800 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <Maximize2 className="w-5 h-5" />
                  <span className="text-[10px] font-mono uppercase tracking-widest">Focus Mode</span>
                </button>

                <div className="flex items-center gap-3 p-3 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-green to-emerald-500 flex items-center justify-center text-black font-bold text-lg shadow-[0_0_20px_rgba(0,255,0,0.2)]">
                    {user.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest truncate">{user.isPro ? 'Pro Active' : 'Standard'}</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full py-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-red-500 transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3 h-3" /> Terminate Session
                </button>
              </div>
            )}
          </motion.aside>
        )}

        {/* Main Content */}
        <main className="flex-1 relative flex flex-col bg-black overflow-hidden min-w-0">
          {/* Header / Taskbar */}
          <header className={`h-16 border-b border-zinc-900 flex items-center justify-between px-8 bg-black/50 backdrop-blur-xl z-40 transition-all ${isFocusMode ? 'opacity-0 hover:opacity-100' : ''}`}>
            <div className="flex items-center gap-6">
              {isFocusMode && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-neon-green rounded flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-black" />
                  </div>
                  <span className="font-display text-sm uppercase tracking-tight">NeuralOS</span>
                </div>
              )}
              {activeTab === 'chat' && messages.length > 0 && (
                <button 
                  onClick={() => setMessages([])}
                  className="flex items-center gap-2 px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-mono uppercase tracking-widest text-zinc-400 hover:text-neon-green hover:border-neon-green/50 transition-all"
                >
                  <MessageSquare className="w-3 h-3" /> New Chat
                </button>
              )}
              <div className="h-4 w-[1px] bg-zinc-800" />
              <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                  Neural Core: Online
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900/50 border border-zinc-800 rounded-full">
                  <Zap className="w-3 h-3 text-neon-green" />
                  Credits: <span className="text-white font-bold ml-1">{user?.credits}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={toggleFocusMode}
                className={`p-2 rounded-lg border transition-all ${isFocusMode ? 'bg-neon-green border-neon-green text-black shadow-[0_0_20px_rgba(0,255,0,0.3)]' : 'border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`}
                title={isFocusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <div className="h-4 w-[1px] bg-zinc-800" />
              <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-neon-green" />
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">v4.0.2-stable</span>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto h-full flex flex-col"
              >
                {messages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-12">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-24 h-24 bg-neon-green rounded-[2rem] flex items-center justify-center shadow-[0_0_60px_rgba(0,255,0,0.3)]"
                    >
                      <Cpu className="w-12 h-12 text-black" />
                    </motion.div>
                    <div className="text-center space-y-4">
                      <h2 className="text-5xl font-display uppercase tracking-tighter">World Class Neural Assistant</h2>
                      <p className="text-zinc-500 text-lg max-w-md mx-auto leading-relaxed">NeuralOS v4 is ready to synthesize your thoughts into reality with world-class AI capabilities.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
                      {[
                        { icon: ImageIcon, label: 'Generate a futuristic city', prompt: 'Generate a high-quality image of a futuristic cyberpunk city with neon lights and flying cars.' },
                        { icon: Video, label: 'Create a nature video', prompt: 'Synthesize a cinematic video of a majestic waterfall in a lush tropical jungle.' },
                        { icon: Layout, label: 'Build a dashboard app', prompt: 'Build a modern React dashboard with a dark theme and activity charts.' },
                        { icon: Zap, label: 'Optimize my prompt', prompt: 'Optimize this prompt for better image generation: "A robot in a garden"' },
                      ].map((suggestion, i) => (
                        <button 
                          key={i}
                          onClick={() => setChatInput(suggestion.prompt)}
                          className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-3xl hover:border-neon-green/50 hover:bg-zinc-900 transition-all text-left group"
                        >
                          <suggestion.icon className="w-5 h-5 text-zinc-500 group-hover:text-neon-green mb-3 transition-colors" />
                          <p className="text-sm font-medium text-zinc-300">{suggestion.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 space-y-8 pb-32">
                    {messages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-6 rounded-[2rem] ${
                          msg.role === 'user' 
                            ? 'bg-neon-green text-black font-medium shadow-lg' 
                            : 'bg-zinc-900/80 border border-zinc-800 text-zinc-200'
                        }`}>
                          <div className="markdown-body">
                            <Markdown>{msg.content}</Markdown>
                          </div>
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-[2rem] flex items-center gap-3">
                          <Loader2 className="w-4 h-4 animate-spin text-neon-green" />
                          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Neural Core Processing...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}

                <div className={`fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-3xl px-8 z-50 transition-all ${isFocusMode ? 'bottom-8' : ''}`}>
                  <div className="bg-zinc-900/80 backdrop-blur-2xl border border-zinc-800 p-2 rounded-[2.5rem] shadow-2xl flex items-end gap-2">
                    <textarea 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleChat())}
                      placeholder="Message NeuralOS..."
                      className="flex-1 bg-transparent border-none focus:ring-0 p-4 text-sm text-zinc-200 resize-none max-h-48 custom-scrollbar"
                      rows={1}
                    />
                    <div className="flex items-center gap-2 p-2">
                      <button className="p-3 text-zinc-500 hover:text-neon-green transition-colors">
                        <Paperclip className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={handleChat}
                        disabled={isChatLoading || !chatInput.trim()}
                        className="p-3 bg-neon-green text-black rounded-2xl hover:shadow-[0_0_20px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50"
                      >
                        <ArrowUp className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-center text-[10px] text-zinc-600 mt-4 uppercase tracking-[0.2em] font-mono">
                    NeuralOS can hallucinate. Verify critical outputs.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'video' && (
              <motion.div 
                key="video"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Zap className="w-3 h-3" /> Veo 3.1 Fast Engine
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Fast Video Generator</h3>
                  <p className="text-sm text-zinc-500">Rapidly synthesize high-fidelity video clips in record time.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between ml-1">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Visual Concept</label>
                        <button 
                          onClick={() => setVideoPrompt("A cinematic drone shot flying through a neon-lit cyberpunk city at night, rain falling, highly detailed, 8k resolution")}
                          className="text-[10px] text-neon-green hover:underline uppercase tracking-widest flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" /> Quick Prompt
                        </button>
                      </div>
                      <textarea 
                        value={videoPrompt}
                        onChange={(e) => setVideoPrompt(e.target.value)}
                        placeholder="A cinematic shot of a futuristic city with flying cars and neon lights..."
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[140px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                      />
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Synthesis Quality</label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: '720p', label: 'Fast (720p)', desc: 'Optimized for speed' },
                            { id: '1080p', label: 'High Def (1080p)', desc: 'Maximum fidelity' }
                          ].map((res) => (
                            <button
                              key={res.id}
                              onClick={() => setVideoResolution(res.id as any)}
                              className={cn(
                                "p-4 rounded-2xl border transition-all text-left group relative overflow-hidden",
                                videoResolution === res.id 
                                  ? "bg-neon-green/10 border-neon-green text-neon-green" 
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                              )}
                            >
                              {res.id === '720p' && (
                                <div className="absolute top-0 right-0 bg-neon-green text-black text-[8px] font-bold px-2 py-1 rounded-bl-lg uppercase tracking-widest">
                                  Fastest
                                </div>
                              )}
                              <div className="text-xs font-bold uppercase tracking-wider mb-1">{res.label}</div>
                              <div className="text-[10px] opacity-60">{res.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
                        <div className="flex items-center gap-3 text-zinc-400">
                          <Settings className="w-4 h-4 text-neon-green" />
                          <span className="text-[10px] font-mono uppercase tracking-widest">Engine: Veo 3.1 Fast</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleVideoGen}
                    disabled={isVideoLoading || !videoPrompt.trim()}
                    className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3 relative overflow-hidden"
                  >
                    {isVideoLoading ? (
                      <>
                        <div className="absolute inset-0 bg-white/20 animate-pulse" />
                        <Loader2 className="w-5 h-5 animate-spin relative z-10" />
                        <span className="relative z-10">{videoStatus || 'Synthesizing Neural Frames...'}</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        <span>Generate Fast Video</span>
                      </>
                    )}
                  </button>

                  {isVideoLoading && (
                    <div className="space-y-2 pt-4">
                      <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-neon-green"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 45, ease: "linear" }}
                        />
                      </div>
                      <p className="text-center text-[10px] text-zinc-500 font-mono uppercase tracking-widest">
                        Estimated time: ~45 seconds
                      </p>
                    </div>
                  )}

                  {videoUrl && !isVideoLoading && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4 pt-6 border-t border-zinc-800/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-widest">Neural Output</span>
                        <button 
                          onClick={() => {
                            const a = document.createElement('a');
                            a.href = videoUrl;
                            a.download = `nano-video-${Date.now()}.mp4`;
                            a.click();
                          }}
                          className="text-[10px] text-neon-green hover:underline flex items-center gap-2 font-bold uppercase tracking-widest"
                        >
                          Download Asset <Maximize className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="aspect-video bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-inner group relative">
                        <video src={videoUrl} controls className="w-full h-full object-cover" />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'image' && (
              <motion.div 
                key="image"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <ImageIcon className="w-3 h-3" /> Nano Bana Engine
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Image Creator</h3>
                  <p className="text-sm text-zinc-500">Generate world-class visual assets using the Nano Bana neural model.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Visual Prompt</label>
                        <textarea 
                          value={imagePrompt}
                          onChange={(e) => setImagePrompt(e.target.value)}
                          placeholder="A cyberpunk samurai in a rainy alleyway..."
                          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[140px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                        />
                      </div>
                      <button 
                        onClick={handleImageGen}
                        disabled={isImageLoading || !imagePrompt.trim()}
                        className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                      >
                        {isImageLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Synthesizing Pixels...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            <span>Generate Visual Asset</span>
                          </>
                        )}
                      </button>
                    </div>

                    {imageUrl && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-4 shadow-2xl"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-widest">Neural Output</span>
                          <button 
                            onClick={() => copyToClipboard(imageUrl)}
                            className="text-[10px] text-neon-green hover:underline flex items-center gap-2 font-bold uppercase tracking-widest"
                          >
                            Copy Base64 <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl group relative">
                          <img src={imageUrl} alt="Generated" className="w-full h-auto" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <a 
                              href={imageUrl} 
                              download="nano-ai-gen.png"
                              className="px-8 py-3 bg-neon-green text-black font-bold rounded-full text-xs uppercase tracking-widest hover:shadow-[0_0_20px_rgba(0,255,0,0.4)] transition-all"
                            >
                              Download Asset
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Synthesis Parameters</h4>
                      <div className="space-y-4">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Aspect Ratio</label>
                        <div className="grid grid-cols-2 gap-3">
                          {["1:1", "3:4", "4:3", "9:16", "16:9"].map((ratio) => (
                            <button
                              key={ratio}
                              onClick={() => setAspectRatio(ratio as any)}
                              className={cn(
                                "py-3 text-[10px] font-bold rounded-xl border transition-all uppercase tracking-widest",
                                aspectRatio === ratio 
                                  ? "bg-neon-green border-neon-green text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]" 
                                  : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                              )}
                            >
                              {ratio}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'animate' && (
              <motion.div 
                key="animate"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Zap className="w-3 h-3" /> Image to Motion
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Kinetic Synthesis</h3>
                  <p className="text-sm text-zinc-500">Bring your static visual assets to life with neural motion.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Source Asset</label>
                      <div className="relative aspect-square max-w-md mx-auto bg-zinc-950/50 rounded-3xl border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center overflow-hidden group transition-all hover:border-neon-green/30">
                        {animateImage ? (
                          <>
                            <img src={animateImage} alt="To animate" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <label className="cursor-pointer px-8 py-3 bg-zinc-800 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-zinc-700 transition-all">
                                Change Asset
                                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                              </label>
                            </div>
                          </>
                        ) : (
                          <label className="cursor-pointer flex flex-col items-center gap-6 p-12 text-center">
                            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800 group-hover:border-neon-green/50 transition-all">
                              <Upload className="w-8 h-8 text-zinc-500 group-hover:text-neon-green transition-all" />
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm font-bold uppercase tracking-widest">Upload Source Asset</p>
                              <p className="text-xs text-zinc-500">PNG, JPG, WEBP up to 10MB</p>
                            </div>
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                          </label>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Motion Intent</label>
                        <textarea 
                          value={animatePrompt}
                          onChange={(e) => setAnimatePrompt(e.target.value)}
                          placeholder="Describe the movement (e.g., gentle wind blowing through hair, subtle camera zoom)..."
                          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[100px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Synthesis Quality</label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: '720p', label: 'Standard (720p)', desc: 'Faster generation' },
                            { id: '1080p', label: 'High Def (1080p)', desc: 'Maximum fidelity' }
                          ].map((res) => (
                            <button
                              key={res.id}
                              onClick={() => setVideoResolution(res.id as any)}
                              className={cn(
                                "p-4 rounded-2xl border transition-all text-left group",
                                videoResolution === res.id 
                                  ? "bg-neon-green/10 border-neon-green text-neon-green" 
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                              )}
                            >
                              <div className="text-xs font-bold uppercase tracking-wider mb-1">{res.label}</div>
                              <div className="text-[10px] opacity-60">{res.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={handleAnimate}
                      disabled={isAnimateLoading || !animateImage}
                      className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                      {isAnimateLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Synthesizing Kinetic Frames...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5" />
                          <span>Animate Asset</span>
                        </>
                      )}
                    </button>
                  </div>

                  {animateVideoUrl && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4 pt-6 border-t border-zinc-800/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-widest">Neural Output</span>
                        <button 
                          onClick={() => {
                            const a = document.createElement('a');
                            a.href = animateVideoUrl;
                            a.download = `nano-animation-${Date.now()}.mp4`;
                            a.click();
                          }}
                          className="text-[10px] text-neon-green hover:underline flex items-center gap-2 font-bold uppercase tracking-widest"
                        >
                          Download Asset <Maximize className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="aspect-video bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-inner group relative">
                        <video src={animateVideoUrl} controls className="w-full h-full object-cover" />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'builder' && (
              <motion.div 
                key="builder"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-6xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Layout className="w-3 h-3" /> Neural Architecture
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">App Builder Lab</h3>
                  <p className="text-sm text-zinc-500">Synthesize functional React components from natural language.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">App Blueprint</label>
                        <textarea 
                          value={builderInput}
                          onChange={(e) => setBuilderInput(e.target.value)}
                          placeholder="Describe your app (e.g., a modern dashboard with a sidebar and dark mode)..."
                          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[200px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                        />
                      </div>

                      <button 
                        onClick={handleBuilder}
                        disabled={isBuilderLoading || !builderInput.trim()}
                        className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                      >
                        {isBuilderLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Synthesizing Code...</span>
                          </>
                        ) : (
                          <>
                            <Cpu className="w-5 h-5" />
                            <span>Build Neural App</span>
                          </>
                        )}
                      </button>

                      <div className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
                        <div className="flex items-center gap-3 text-zinc-400">
                          <Terminal className="w-4 h-4 text-neon-green" />
                          <span className="text-[10px] font-mono uppercase tracking-widest">Stack: React + Tailwind</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                      <div className="space-y-3 h-full flex flex-col">
                        <div className="flex items-center justify-between ml-1">
                          <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Source Code</label>
                          {generatedCode && (
                            <button 
                              onClick={() => copyToClipboard(generatedCode)}
                              className="text-[10px] text-neon-green hover:underline uppercase tracking-widest font-bold flex items-center gap-1"
                            >
                              <Copy className="w-3 h-3" /> Copy Code
                            </button>
                          )}
                        </div>
                        <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl p-6 overflow-auto custom-scrollbar font-mono text-xs text-zinc-400 leading-relaxed min-h-[400px]">
                          {isBuilderLoading ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30">
                              <Loader2 className="w-12 h-12 animate-spin" />
                              <p className="text-[10px] uppercase tracking-widest animate-pulse">Compiling Neural Logic...</p>
                            </div>
                          ) : generatedCode ? (
                            <pre className="whitespace-pre-wrap">{generatedCode}</pre>
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-20">
                              <Cpu className="w-16 h-16" />
                              <p className="text-[10px] uppercase tracking-widest">Awaiting Blueprint...</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'tts' && (
              <motion.div 
                key="tts"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Volume2 className="w-3 h-3" /> Neural Voice Synthesis
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Text to Speech</h3>
                  <p className="text-sm text-zinc-500">Convert your text into high-fidelity neural voices.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Input Text</label>
                        <textarea 
                          value={ttsText}
                          onChange={(e) => setTtsText(e.target.value)}
                          placeholder="Enter text to convert to speech..."
                          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[140px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                        />
                      </div>

                      <button 
                        onClick={() => handleSpeechGen()}
                        disabled={isTtsLoading || !ttsText.trim()}
                        className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                      >
                        {isTtsLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Synthesizing Voice...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-5 h-5" />
                            <span>Synthesize Speech</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Voice Profile</label>
                        <div className="grid grid-cols-2 gap-3">
                          {voices.map((voice) => (
                            <button
                              key={voice}
                              onClick={() => setTtsVoice(voice)}
                              className={cn(
                                "p-4 rounded-2xl border transition-all text-left group",
                                ttsVoice === voice 
                                  ? "bg-neon-green/10 border-neon-green text-neon-green" 
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                              )}
                            >
                              <div className="text-xs font-bold uppercase tracking-wider mb-1">{voice}</div>
                              <div className="text-[10px] opacity-60">Neural Profile</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {ttsAudioUrl && (
                        <div className="p-6 rounded-2xl bg-zinc-950/50 border border-zinc-800/50 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Audio Output</span>
                            <button 
                              onClick={() => {
                                const audio = new Audio(ttsAudioUrl);
                                audio.play();
                              }}
                              className="text-neon-green hover:text-white transition-colors"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                          </div>
                          <audio src={ttsAudioUrl} controls className="w-full h-8" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'youtube' && (
              <motion.div 
                key="youtube"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto h-full flex flex-col"
              >
                <div className="text-center space-y-2 mb-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Youtube className="w-3 h-3" /> Neural Search
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">YouTube Search Engine</h3>
                  <p className="text-sm text-zinc-500">Find the best video content with AI-powered search.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 rounded-[2.5rem] p-8 space-y-6 shadow-2xl flex-1 flex flex-col">
                  <form onSubmit={handleYoutubeSearch} className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-neon-green/20 to-transparent rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
                    <input 
                      type="text"
                      value={youtubeQuery}
                      onChange={(e) => setYoutubeQuery(e.target.value)}
                      placeholder="Search for tutorials, reviews, music..."
                      className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl py-5 pl-6 pr-16 focus:outline-none focus:border-neon-green/50 transition-all shadow-2xl relative"
                    />
                    <button 
                      type="submit"
                      disabled={isYoutubeLoading || !youtubeQuery.trim()}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-neon-green text-black rounded-xl hover:shadow-[0_0_20px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50"
                    >
                      {isYoutubeLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    </button>
                  </form>

                  <div className="flex-1 bg-zinc-950/50 rounded-3xl border border-zinc-800 p-8 overflow-y-auto custom-scrollbar">
                    {isYoutubeLoading ? (
                      <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-50">
                        <Loader2 className="w-16 h-16 text-neon-green animate-spin" />
                        <p className="text-sm font-mono uppercase tracking-widest animate-pulse">Searching Neural Network...</p>
                      </div>
                    ) : youtubeResults ? (
                      <div className="markdown-body">
                        <Markdown>{youtubeResults}</Markdown>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-20">
                        <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800">
                          <Youtube className="w-12 h-12" />
                        </div>
                        <p className="text-sm font-mono uppercase tracking-widest">Enter a query to begin synthesis</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'prompt' && (
              <motion.div 
                key="prompt"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Zap className="w-3 h-3" /> Prompt Engineering
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Neural Prompt Lab</h3>
                  <p className="text-sm text-zinc-500">Optimize your creative intent for maximum AI fidelity.</p>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Base Concept</label>
                        <textarea 
                          value={promptInput}
                          onChange={(e) => setPromptInput(e.target.value)}
                          placeholder="Enter a simple idea (e.g., a cat in space)..."
                          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 min-h-[140px] focus:outline-none focus:border-neon-green/50 transition-all resize-none text-sm leading-relaxed"
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Target Model</label>
                        <div className="grid grid-cols-3 gap-3">
                          {['image', 'video', 'chat'].map((type) => (
                            <button
                              key={type}
                              onClick={() => setPromptType(type as any)}
                              className={cn(
                                "py-3 text-[10px] font-bold rounded-xl border transition-all uppercase tracking-widest",
                                promptType === type 
                                  ? "bg-neon-green border-neon-green text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]" 
                                  : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                              )}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button 
                        onClick={handlePromptGen}
                        disabled={isPromptLoading || !promptInput.trim()}
                        className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                      >
                        {isPromptLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Engineering Neural Prompt...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            <span>Optimize Prompt</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3 h-full flex flex-col">
                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Optimized Output</label>
                        <div className="flex-1 bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 text-sm text-zinc-300 leading-relaxed min-h-[200px] relative group">
                          {isPromptLoading ? (
                            <div className="h-full flex items-center justify-center opacity-30">
                              <Loader2 className="w-8 h-8 animate-spin" />
                            </div>
                          ) : optimizedPrompt ? (
                            <>
                              <p className="pr-10">{optimizedPrompt}</p>
                              <button 
                                onClick={() => copyToClipboard(optimizedPrompt)}
                                className="absolute top-4 right-4 p-2 bg-zinc-900 border border-zinc-800 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:text-neon-green"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <div className="absolute bottom-4 right-4 flex gap-2">
                                <button 
                                  onClick={() => {
                                    if (promptType === 'image') {
                                      setActiveTab('image');
                                      setImagePrompt(optimizedPrompt);
                                    } else if (promptType === 'video') {
                                      setActiveTab('video');
                                      setVideoPrompt(optimizedPrompt);
                                    } else {
                                      setActiveTab('chat');
                                      setChatInput(optimizedPrompt);
                                    }
                                  }}
                                  className="px-4 py-2 bg-neon-green text-black text-[10px] font-bold uppercase tracking-widest rounded-lg hover:shadow-[0_0_15px_rgba(0,255,0,0.3)] transition-all"
                                >
                                  Use Prompt
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-20">
                              <Terminal className="w-12 h-12" />
                              <p className="text-[10px] font-mono uppercase tracking-widest">Awaiting Input...</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'redeem' && (
              <motion.div 
                key="redeem"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <Gift className="w-3 h-3" /> Billing & Access
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Neural Subscription</h3>
                  <p className="text-sm text-zinc-500">Manage your access to world-class neural computation.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-8 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                          <Zap className="w-24 h-24 text-neon-green" />
                        </div>
                        <div className="space-y-1 relative">
                          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Available Balance</p>
                          <h4 className="text-6xl font-display text-neon-green tracking-tighter">{user?.credits?.toLocaleString()}</h4>
                          <p className="text-xs text-zinc-400">Computational Units</p>
                        </div>
                        <div className="pt-6 border-t border-zinc-800/50 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-zinc-400">Membership Tier</span>
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                              user?.isPro ? "bg-neon-green/10 border-neon-green/20 text-neon-green" : "bg-zinc-800 border-zinc-700 text-zinc-500"
                            )}>
                              {user?.isPro ? 'PRO ACTIVE' : 'INACTIVE'}
                            </span>
                          </div>
                          {!user?.isPro && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                              <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest text-center">Subscription Required for Neural Tools</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
                        <div className="space-y-3">
                          <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest ml-1">Subscription Key</label>
                          <div className="relative">
                            <input 
                              value={redeemInput}
                              onChange={(e) => setRedeemInput(e.target.value)}
                              placeholder="XXXX-XXXX-XXXX-XXXX"
                              className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl py-5 px-6 focus:outline-none focus:border-neon-green/50 transition-all text-sm font-mono tracking-widest uppercase text-center"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={handleRedeem}
                          className="w-full py-5 bg-neon-green text-black font-bold uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(0,255,0,0.4)] transition-all flex items-center justify-center gap-3"
                        >
                          <Zap className="w-5 h-5" />
                          <span>Activate Subscription</span>
                        </button>
                      </div>
                    </div>

                    {/* Credit Usage History Chart */}
                    <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Credit Usage History (7 Days)</h4>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-neon-green rounded-full shadow-[0_0_8px_rgba(0,255,0,0.5)]"></div>
                          <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Neural Load</span>
                        </div>
                      </div>
                      <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={user?.creditUsageHistory || []}>
                            <defs>
                              <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00FF00" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#00FF00" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                            <XAxis 
                              dataKey="date" 
                              stroke="#525252" 
                              fontSize={10} 
                              tickLine={false} 
                              axisLine={false}
                              tickFormatter={(val) => val.split('/')[0] + '/' + val.split('/')[1]}
                            />
                            <YAxis 
                              stroke="#525252" 
                              fontSize={10} 
                              tickLine={false} 
                              axisLine={false}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: '#09090b', 
                                border: '1px solid #27272a',
                                borderRadius: '12px',
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                              }}
                              itemStyle={{ color: '#00FF00' }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="usage" 
                              stroke="#00FF00" 
                              fillOpacity={1} 
                              fill="url(#colorUsage)" 
                              strokeWidth={2}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl space-y-6">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Profile Details</h4>
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Account Name</p>
                          <p className="text-sm font-bold uppercase tracking-widest">{user?.name}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Email Address</p>
                          <p className="text-sm text-zinc-300">{user?.email}</p>
                        </div>
                        <div className="pt-4 border-t border-zinc-800/50 space-y-4">
                          <div className="flex justify-between items-center">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Created At</p>
                            <p className="text-[10px] text-zinc-400 uppercase tracking-widest">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Last Login</p>
                            <p className="text-[10px] text-zinc-400 uppercase tracking-widest">{user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-2">Free Neural IDs</h4>
                      <div className="space-y-4">
                        {[
                          { name: 'Beta Access ID', code: 'BETA-TESTER', reward: '100 Units' },
                          { name: 'Community ID', code: 'AI-WORLD-CLASS', reward: '1000 Units' },
                          { name: 'Nano Bana ID', code: 'NANO-2026-BANA', reward: '500 Units' }
                        ].map((id, idx) => (
                          <div 
                            key={idx}
                            className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-4 rounded-2xl flex justify-between items-center group hover:border-neon-green/30 transition-all"
                          >
                            <div className="space-y-1">
                              <p className="font-bold text-[10px] uppercase tracking-widest text-zinc-300">{id.name}</p>
                              <p className="text-[12px] font-mono text-neon-green">{id.code}</p>
                            </div>
                            <button 
                              onClick={() => {
                                setRedeemInput(id.code);
                                toast.info('Neural ID Loaded');
                              }}
                              className="px-3 py-1.5 bg-zinc-800 text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-zinc-700 transition-all"
                            >
                              Load ID
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-2">Available Plans</h4>
                      <div className="space-y-4">
                        {[
                          { name: 'Nano Pro', desc: 'Full access to all neural tools', price: '$29/mo', code: 'NANO-2026-BANA' },
                          { name: 'Ultra Neural', desc: 'Unlimited high-fidelity synthesis', price: '$99/mo', code: 'NANO-ULTRA' }
                        ].map((plan, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-6 rounded-3xl flex justify-between items-center group hover:border-neon-green/30 transition-all shadow-lg"
                          >
                            <div className="space-y-1">
                              <p className="font-bold text-sm group-hover:text-neon-green transition-colors tracking-widest uppercase">{plan.name}</p>
                              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{plan.desc}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-neon-green">{plan.price}</p>
                              <p className="text-[8px] text-zinc-600 font-mono">KEY: {plan.code}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-green/10 text-neon-green rounded-full border border-neon-green/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                    <History className="w-3 h-3" /> Neural Logs
                  </div>
                  <h3 className="text-4xl font-display uppercase tracking-tight">Generation History</h3>
                  <p className="text-sm text-zinc-500">Review your past neural generations and assets.</p>
                </div>

                <div className="space-y-6">
                  {history.length === 0 ? (
                    <div className="p-20 bg-zinc-900/40 backdrop-blur-xl border border-dashed border-zinc-800 rounded-[2.5rem] text-center text-zinc-600 uppercase tracking-widest text-xs shadow-2xl">
                      Neural archives are empty.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {history.map((item, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 p-8 rounded-[2.5rem] space-y-6 hover:border-neon-green/30 transition-all shadow-2xl group"
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] bg-neon-green/10 text-neon-green border border-neon-green/20 px-3 py-1 font-bold rounded-full uppercase tracking-widest">{item.type}</span>
                              <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">{new Date(item.timestamp).toLocaleString()}</span>
                            </div>
                            <button 
                              onClick={() => setHistory(prev => prev.filter((_, i) => i !== idx))}
                              className="p-2 text-zinc-600 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {item.type === 'chat' && (
                            <div className="space-y-4">
                              <div className="flex items-start gap-4">
                                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                                  <User className="w-4 h-4 text-zinc-400" />
                                </div>
                                <p className="text-sm text-zinc-400 italic leading-relaxed">"{item.query}"</p>
                              </div>
                              <div className="p-6 bg-zinc-950/50 rounded-3xl border border-zinc-800/50 text-sm text-zinc-300 line-clamp-3 leading-relaxed">
                                {item.response}
                              </div>
                            </div>
                          )}

                          {item.type === 'builder' && (
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">App Blueprint</p>
                                <p className="text-sm text-zinc-400 italic leading-relaxed">"{item.prompt}"</p>
                              </div>
                              <div className="p-6 bg-zinc-950 rounded-3xl border border-zinc-800/50 font-mono text-[10px] text-zinc-500 line-clamp-6 leading-relaxed overflow-hidden relative group">
                                <pre>{item.code}</pre>
                                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-zinc-950 to-transparent" />
                                <button 
                                  onClick={() => copyToClipboard(item.code)}
                                  className="absolute top-4 right-4 p-2 bg-zinc-900 border border-zinc-800 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:text-neon-green"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}

                          {item.type === 'tts' && (
                            <div className="flex flex-col md:flex-row gap-8">
                              <div className="w-full md:w-48 aspect-square bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 flex-shrink-0 shadow-inner group-hover:border-neon-green/30 transition-all flex items-center justify-center">
                                <Volume2 className="w-12 h-12 text-zinc-700" />
                              </div>
                              <div className="flex-1 space-y-4">
                                <div className="space-y-2">
                                  <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Neural Text</p>
                                  <p className="text-sm text-zinc-400 italic leading-relaxed">"{item.text}"</p>
                                </div>
                                <div className="flex items-center gap-4 pt-4">
                                  <button 
                                    onClick={() => {
                                      const audio = new Audio(item.url);
                                      audio.play();
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-neon-green text-black rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all border border-neon-green/20"
                                  >
                                    Play Audio <Play className="w-3 h-3" />
                                  </button>
                                  <a 
                                    href={item.url} 
                                    download="nano-ai-speech.mp3"
                                    className="p-2 text-zinc-500 hover:text-neon-green transition-colors"
                                  >
                                    <Maximize className="w-4 h-4" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          )}

                          {(item.type === 'image' || item.type === 'video' || item.type === 'animation') && (
                            <div className="flex flex-col md:flex-row gap-8">
                              <div className="w-full md:w-48 aspect-square bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 flex-shrink-0 shadow-inner group-hover:border-neon-green/30 transition-all">
                                {item.type === 'image' ? (
                                  <img src={item.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center space-y-2 text-zinc-700">
                                    <Video className="w-10 h-10" />
                                    <span className="text-[8px] font-mono uppercase tracking-widest">Video Asset</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 space-y-4">
                                <div className="space-y-2">
                                  <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Neural Prompt</p>
                                  <p className="text-sm text-zinc-400 italic leading-relaxed">"{item.prompt}"</p>
                                </div>
                                <div className="flex items-center gap-4 pt-4">
                                  <a 
                                    href={item.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-xl text-[10px] text-white hover:bg-zinc-700 uppercase tracking-widest font-bold transition-all border border-zinc-700"
                                  >
                                    View Asset <Maximize className="w-3 h-3" />
                                  </a>
                                  <button 
                                    onClick={() => copyToClipboard(item.url)}
                                    className="p-2 text-zinc-500 hover:text-neon-green transition-colors"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <footer className="h-10 border-t border-zinc-800 bg-zinc-950 px-6 flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          <div className="flex items-center gap-4">
            <span>© 2026 NanoAI Hub</span>
            <div className="w-1 h-1 rounded-full bg-zinc-800" />
            <span>v2.5.0-STABLE</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-neon-green transition-colors flex items-center gap-1">
              <Github className="w-3 h-3" /> Source
            </a>
            <a href="#" className="hover:text-neon-green transition-colors flex items-center gap-1">
              <Youtube className="w-3 h-3" /> Tutorials
            </a>
          </div>
        </footer>
      </main>
    </div>
  </div>
);
}
