import React, { useState, useCallback } from 'react';
import { UploadDropzone } from './components/UploadDropzone';
import { PreferenceControls } from './components/PreferenceControls';
import { ImageCensor } from './components/ImageCensor';
import { AnalysisResultList } from './components/AnalysisResultList';
import { Detection, Preferences, ProcessingStatus, Category } from './types';
import { DEFAULT_PREFERENCES } from './constants';
import { analyzeImage, fileToBase64 } from './services/geminiService';
import { Shield, BrainCircuit, RotateCcw, Download } from 'lucide-react';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [detections, setDetections] = useState<Detection[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setErrorMsg(null);
    setDetections([]);
    
    // Create preview
    const objectUrl = URL.createObjectURL(selectedFile);
    setFilePreview(objectUrl);

    // If it's a video, we grab a thumbnail frame for demo purposes (simplified)
    // For images, we just use the object URL.
    if (selectedFile.type.startsWith('video/')) {
        // In a real full video app, we would process frame by frame.
        // Here we simulate by telling the user we are analyzing a keyframe.
        // We can extract a frame using a hidden video element, but for now let's assume valid image input for full functionality
        // or just let the user know video mode is in "Frame Preview" mode.
    }

    if (preferences.autoProcess) {
      processFile(selectedFile);
    }
  }, [preferences.autoProcess]);

  const processFile = async (targetFile: File) => {
    try {
      setStatus('analyzing');
      setErrorMsg(null);

      const base64 = await fileToBase64(targetFile);
      
      // Filter active categories
      const activeCats = (Object.keys(preferences.categories) as Category[]).filter(
        c => preferences.categories[c]
      );

      const result = await analyzeImage(base64, activeCats);
      setDetections(result);
      setStatus('complete');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || "Failed to analyze image. Ensure API key is valid.");
    }
  };

  const handleReset = () => {
    setFile(null);
    setFilePreview(null);
    setDetections([]);
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleDownload = () => {
    // Simple canvas download trick
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `censored-${file?.name || 'image'}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-slate-200 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0b1121]/80 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 tracking-tight">SafeView AI</h1>
              <p className="text-xs text-slate-400 font-mono">POWERED BY GEMINI VISION</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700">
              <div className={`w-2 h-2 rounded-full ${status === 'analyzing' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></div>
              <span className="text-xs font-medium text-slate-400">System Ready</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Intro / Welcome State */}
        {!file && (
          <div className="max-w-3xl mx-auto text-center mb-12 mt-10 space-y-6 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 pb-2">
              Intelligent Content Censorship
            </h2>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Automatically detect and obfuscate sensitive visual data using advanced computer vision. 
              Protect users from gore, weapons, nudity, and offensive symbols in real-time.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-left">
              {[
                { title: 'Detection', desc: 'Identifies blood, weapons, nudity, and hate symbols.', icon: BrainCircuit },
                { title: 'Localization', desc: 'Precise bounding-box tracking for minimal visual impact.', icon: Shield },
                { title: 'Obfuscation', desc: 'Customizable blurring and pixelation filters.', icon: EyeOffIcon }
              ].map((f, i) => (
                <div key={i} className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
                  <f.icon className="w-8 h-8 text-indigo-400 mb-4" />
                  <h3 className="font-semibold text-slate-200 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400">{f.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-12">
               <UploadDropzone onFileSelect={handleFileSelect} />
            </div>
          </div>
        )}

        {/* Main Workspace */}
        {file && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
            
            {/* Sidebar Controls */}
            <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto">
              <PreferenceControls 
                preferences={preferences} 
                onChange={(newPrefs) => {
                  setPreferences(newPrefs);
                  // If we already have detections, changing prefs (like blur type) updates instantly via React state in ImageCensor
                  // If we change categories, we might need to re-process if we filtered out data on the server side? 
                  // In this app, we filter detections on client-side render, but we request ALL categories from API usually. 
                  // But to be safe/optimal, if categories change significantly, maybe re-run?
                  // For this demo, let's assume we request all active categories. If user enables a new one, we re-run.
                  if (!newPrefs.autoProcess) return; // Wait for manual trigger
                  
                  // Simple check: did categories enable change?
                  const oldCats = Object.entries(preferences.categories).filter(([_, v]) => v).map(([k]) => k);
                  const newCats = Object.entries(newPrefs.categories).filter(([_, v]) => v).map(([k]) => k);
                  if (newCats.some(c => !oldCats.includes(c))) {
                     // New category enabled, re-run analysis
                     processFile(file);
                  }
                }} 
                disabled={status === 'analyzing'}
              />
              
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-4 flex flex-col gap-4">
                 <button 
                  onClick={() => processFile(file)}
                  disabled={status === 'analyzing'}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-lg font-medium shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center gap-2"
                >
                  {status === 'analyzing' ? (
                     <>Processing...</>
                  ) : (
                     <><BrainCircuit className="w-4 h-4" /> Run Analysis</>
                  )}
                </button>
                <button 
                  onClick={handleReset}
                  className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Upload New File
                </button>
              </div>
            </div>

            {/* Main Canvas Area */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex-1 bg-slate-900/50 rounded-2xl border border-slate-800 p-1 relative flex flex-col">
                 <div className="absolute top-4 right-4 z-20 flex gap-2">
                   <button 
                     onClick={handleDownload}
                     className="p-2 bg-slate-900/80 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg backdrop-blur-md border border-slate-700 transition-all"
                     title="Download Processed Image"
                   >
                     <Download className="w-5 h-5" />
                   </button>
                 </div>

                 {filePreview && (
                   <ImageCensor 
                      imageUrl={filePreview} 
                      detections={detections}
                      preferences={preferences}
                      status={status}
                   />
                 )}
              </div>
              
              {/* Error Toast */}
              {errorMsg && (
                <div className="mt-4 p-4 bg-red-900/20 border border-red-800/50 rounded-lg flex items-center gap-3 text-red-200">
                  <Shield className="w-5 h-5 shrink-0" />
                  <p className="text-sm">{errorMsg}</p>
                </div>
              )}
            </div>

            {/* Right Panel: Results */}
            <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto">
               <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 h-full">
                  <AnalysisResultList detections={detections} />
               </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

// Icon helper since lucide-react exports components
function EyeOffIcon(props: any) {
    return (
        <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
    )
}
