import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, Music, CloudLightning, X } from 'lucide-react';
import { useLiveAPI } from './hooks/use-live-api';
import { AIAvatar } from './components/AIAvatar';

export default function App() {
  const [currentSong, setCurrentSong] = useState<{ name: string, artist: string } | null>(null);
  const [isSongLoading, setIsSongLoading] = useState(false);
  const [songError, setSongError] = useState<string | null>(null);
  
  // Expression state for the 3D avatar
  const [expression, setExpression] = useState<'neutral' | 'happy' | 'romantic' | 'sad'>('neutral');

  /**
   * Keyword detection for expressions
   */
  const handleResponse = useCallback((text: string) => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('pyaar') || lowerText.includes('love') || lowerText.includes('humsafar') || lowerText.includes('jaan')) {
      setExpression('romantic');
    } else if (lowerText.includes('khush') || lowerText.includes('happy') || lowerText.includes('acha') || lowerText.includes('giggle')) {
      setExpression('happy');
    } else if (lowerText.includes('dukh') || lowerText.includes('sad') || lowerText.includes('sorry') || lowerText.includes('pareshan')) {
      setExpression('sad');
    } else {
      // Reset to neutral after a delay if no keywords found
      setTimeout(() => setExpression('neutral'), 3000);
    }
  }, []);

  const handlePlaySong = useCallback((song: string, artist: string) => {
    setIsSongLoading(true);
    setSongError(null);
    
    setTimeout(() => {
      if (!song) {
        setSongError("I couldn't find that song, Nitin... can you tell me the name again?");
        setIsSongLoading(false);
      } else {
        setCurrentSong({ name: song, artist });
        setIsSongLoading(false);
      }
    }, 800);
  }, []);

  const { isConnected, isSpeaking, error, connect, disconnect } = useLiveAPI(handlePlaySong, handleResponse);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-sans text-slate-100 overflow-hidden relative">
      
      {/* 3D Cinematic Avatar Layer */}
      {/* 
          NOTE: Place your GLB model at /src/assets/avatar.glb 
          The model should have ARKit blendshapes for lip-sync and expressions.
      */}
      <AIAvatar isSpeaking={isSpeaking} expression={expression} />

      {/* Minimal UI Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col pointer-events-none">
        
        {/* Top Status (Optional, very minimal) */}
        <header className="p-12 flex justify-between items-start w-full">
          <AnimatePresence>
            {isConnected && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
                <span className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em]">Neural Link Active</span>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col items-center justify-center w-full relative">
          
          {/* Connection Error */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-red-500/20 text-red-400 px-6 py-3 rounded-2xl text-xs font-bold backdrop-blur-xl border border-red-500/30 pointer-events-auto"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Music Player Card - Only shows when active, minimal style */}
          <AnimatePresence>
            {(currentSong || isSongLoading || songError) && (
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="absolute right-12 top-1/2 -translate-y-1/2 w-72 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl pointer-events-auto"
              >
                {isSongLoading ? (
                  <div className="flex flex-col items-center py-4 gap-3">
                    <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Syncing Audio...</p>
                  </div>
                ) : songError ? (
                  <div className="flex flex-col items-center gap-4">
                    <CloudLightning className="text-red-400 w-6 h-6" />
                    <p className="text-white text-center text-xs leading-relaxed">{songError}</p>
                    <button onClick={() => setSongError(null)} className="text-[10px] font-black uppercase text-white/40 hover:text-white">Dismiss</button>
                  </div>
                ) : currentSong ? (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-white font-bold text-sm truncate">{currentSong.name}</h3>
                        <p className="text-white/40 text-[10px]">{currentSong.artist}</p>
                      </div>
                      <button onClick={() => setCurrentSong(null)} className="text-white/20 hover:text-white"><X size={16} /></button>
                    </div>
                    <a 
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(currentSong.name + ' ' + currentSong.artist)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      <Music size={12} />
                      Play Song
                    </a>
                  </div>
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer Controls - Minimal Glowing Call Button */}
        <footer className="p-12 flex items-center justify-center w-full">
          <AnimatePresence>
            {!isConnected ? (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={connect}
                className="w-20 h-20 rounded-full bg-blue-600 text-white shadow-[0_0_40px_rgba(37,99,235,0.6)] flex items-center justify-center hover:bg-blue-500 transition-all border-4 border-white/20 pointer-events-auto group"
              >
                <Phone className="w-8 h-8 fill-current group-hover:rotate-12 transition-transform" />
              </motion.button>
            ) : (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={disconnect}
                className="w-16 h-16 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white/40 hover:text-white hover:bg-red-500/20 hover:border-red-500/30 transition-all pointer-events-auto flex items-center justify-center"
              >
                <PhoneOff className="w-6 h-6" />
              </motion.button>
            )}
          </AnimatePresence>
        </footer>
      </div>

      {/* Cinematic Vignette */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_200px_rgba(0,0,0,0.8)]" />
    </div>
  );
}
