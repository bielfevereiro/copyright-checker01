
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ResultCard from './components/ResultCard';
import { analyzeCopyright } from './services/geminiService';
import { CopyrightResult, View } from './types';
import { AboutPage, PrivacyPolicyPage, TermsOfServicePage, ContactPage } from './components/StaticPages';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CopyrightResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentView, setCurrentView] = useState<View>('home');

  const steps = [
    "Fetching audio fingerprints...",
    "Querying public database repositories...",
    "Matching acoustic patterns with licensing data...",
    "Validating intellectual property ownership...",
    "Generating detailed risk report..."
  ];

  useEffect(() => {
    let stepInterval: any;
    let progressInterval: any;

    if (isLoading) {
      setProgress(0);
      setLoadingStep(0);

      // Cycle through text steps
      stepInterval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % steps.length);
      }, 2500);

      // Progress counter 0-100%
      // We aim to reach ~99% over about 12 seconds, then wait for the actual response
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 90) return prev + Math.floor(Math.random() * 3) + 1;
          if (prev < 99) return prev + 1;
          return prev;
        });
      }, 150);
    } else {
      setProgress(100);
    }

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeCopyright(url);
      setResult(data);
    } catch (err: any) {
      setError("Unable to analyze this link. Please check the URL and try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setUrl('');
    setError(null);
    setProgress(0);
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (currentView) {
      case 'about': return <AboutPage />;
      case 'privacy': return <PrivacyPolicyPage />;
      case 'terms': return <TermsOfServicePage />;
      case 'contact': return <ContactPage />;
      default: return (
        <>
          {!result && !isLoading && (
            <div className="text-center max-w-3xl mb-12 animate-in slide-in-from-bottom-4 duration-700">
              <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight">
                Instant Music <span className="text-indigo-500">Copyright</span> Check.
              </h1>
              <p className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
                Protect your content. Verify any music link from YouTube, Instagram, or TikTok 
                before you publish. AI-powered scanning of global rights databases.
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="w-full max-w-md glass p-10 rounded-3xl border border-indigo-500/20 flex flex-col items-center text-center animate-in zoom-in duration-300">
              <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle
                    cx="50" cy="50" r="45"
                    fill="none" stroke="currentColor"
                    strokeWidth="4"
                    className="text-white/5"
                  />
                  <circle
                    cx="50" cy="50" r="45"
                    fill="none" stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray="283"
                    strokeDashoffset={283 - (283 * progress / 100)}
                    className="text-indigo-500 transition-all duration-300 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-3xl font-black text-white">{progress}%</div>
              </div>
              
              <p className="text-indigo-400 font-bold mb-2 uppercase tracking-widest text-xs">Analysis in progress</p>
              <p className="text-white text-lg font-medium h-12 flex items-center justify-center">{steps[loadingStep]}</p>
              
              <div className="w-full h-1.5 bg-slate-800 rounded-full mt-6 overflow-hidden">
                 <div 
                   className="h-full bg-indigo-500 transition-all duration-300 ease-out" 
                   style={{width: `${progress}%`}}
                 ></div>
              </div>
            </div>
          ) : result ? (
            <ResultCard result={result} onReset={handleReset} />
          ) : (
            <form onSubmit={handleSubmit} className="w-full max-w-3xl glass p-3 rounded-3xl flex flex-col md:flex-row gap-3 border border-white/5 shadow-2xl">
              <div className="flex-1 relative">
                <input 
                  type="url" 
                  required
                  placeholder="Paste YouTube, TikTok, or Instagram link..." 
                  className="w-full bg-transparent border-none text-white px-6 py-4 focus:outline-none focus:ring-0 text-lg placeholder:text-slate-600"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <div className="absolute left-6 -top-6 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Source Link</div>
              </div>
              <button 
                type="submit"
                disabled={!url}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 group"
              >
                Verify Now
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </form>
          )}

          {error && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {error}
            </div>
          )}

          {!result && !isLoading && (
            <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
              {[
                { title: "Universal Scanner", desc: "Supports YouTube Shorts, TikTok videos, and Instagram Reels out of the box.", icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" },
                { title: "Copyright Radar", desc: "Cross-references global PRO databases including ASCAP, BMI, and SESAC.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { title: "Smart Reporting", desc: "Get ownership details, label info, and specific licensing restrictions instantly.", icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" }
              ].map((item, i) => (
                <div key={i} className="glass p-6 rounded-3xl border border-white/5 hover:border-white/10 transition-all group">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                    </svg>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}
        </>
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center">
      <Header onNavigate={handleNavigate} currentView={currentView} />
      
      <main className="w-full max-w-6xl px-6 pt-32 pb-20 flex flex-col items-center flex-grow">
        {renderContent()}
      </main>

      <footer className="mt-auto w-full max-w-6xl px-6 py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm gap-4">
        <p>© 2024 CopyShield AI. All music data is pulled from public repositories.</p>
        <div className="flex flex-wrap justify-center gap-8">
          <button onClick={() => handleNavigate('about')} className="hover:text-white transition-colors">About</button>
          <button onClick={() => handleNavigate('privacy')} className="hover:text-white transition-colors">Privacy Policy</button>
          <button onClick={() => handleNavigate('terms')} className="hover:text-white transition-colors">Terms of Service</button>
          <button onClick={() => handleNavigate('contact')} className="hover:text-white transition-colors">Contact</button>
        </div>
      </footer>
    </div>
  );
};

export default App;
