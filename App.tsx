import React, { useState } from 'react';
import { AnalysisStatus, ScriptAnalysisResult, HistoryItem } from './types';
import { analyzeVideo } from './services/geminiService';
import { saveHistoryItem } from './services/historyService';
import UploadSection from './components/UploadSection';
import ResultSection from './components/ResultSection';
import HistoryDrawer from './components/HistoryDrawer';
import { Clapperboard, Sparkles, History } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<ScriptAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleAnalyze = async (file: File) => {
    setStatus(AnalysisStatus.ANALYZING);
    setError(null);
    setResult(null);

    try {
      // 1. Get Text Analysis from Gemini
      const data = await analyzeVideo(file);
      
      setResult(data);
      setStatus(AnalysisStatus.COMPLETED);

      // 2. Save to History
      saveHistoryItem(data, file.name);
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || "发生未知错误，请重试。");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleRestoreHistory = (item: HistoryItem) => {
    setResult(item.result);
    setStatus(AnalysisStatus.COMPLETED);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-slate-200 selection:bg-indigo-500/30">
      <div className="container mx-auto px-4 py-12 pb-24 relative">
        
        {/* Header Actions */}
        <div className="absolute top-6 right-4 md:right-8 z-10">
          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-700 text-indigo-300 text-sm font-medium rounded-lg border border-slate-700 transition-all backdrop-blur-sm"
          >
            <History className="w-4 h-4" />
            <span>历史记录</span>
          </button>
        </div>

        {/* Header */}
        <header className="text-center mb-16 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-indigo-500/20 blur-[80px] rounded-full pointer-events-none"></div>
          <div className="inline-flex items-center justify-center gap-3 mb-4">
             <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
                <Clapperboard className="w-8 h-8 text-white" />
             </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200 tracking-tight mb-4">
            Douyin Script Extractor
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            AI 驱动的视频反向工程工具。上传视频文件，一键提取
            <span className="text-emerald-400 font-medium mx-1">口播文案</span>
            和
            <span className="text-indigo-400 font-medium mx-1">分镜脚本</span>。
          </p>
        </header>

        {/* Main Content */}
        <main className="flex flex-col items-center w-full">
          
          <UploadSection onAnalyze={handleAnalyze} isAnalyzing={status === AnalysisStatus.ANALYZING} />

          {status === AnalysisStatus.ERROR && (
            <div className="mt-8 w-full max-w-2xl p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3 text-red-200 animate-fadeIn">
              <span className="text-xl">⚠️</span>
              <div>
                <h3 className="font-bold">分析失败</h3>
                <p className="text-sm opacity-80">{error}</p>
              </div>
            </div>
          )}

          {status === AnalysisStatus.COMPLETED && result && (
            <div className="w-full animate-fadeIn">
              <div className="flex items-center justify-center gap-2 my-8 text-slate-500">
                <span className="h-px w-12 bg-slate-700"></span>
                <span className="flex items-center gap-1 text-sm uppercase tracking-widest font-semibold">
                  <Sparkles className="w-4 h-4 text-amber-400" /> 分析结果
                </span>
                <span className="h-px w-12 bg-slate-700"></span>
              </div>
              <ResultSection result={result} />
            </div>
          )}
        </main>
        
        {/* Footer */}
        <footer className="text-center mt-24 text-slate-600 text-sm">
          <p>Powered by Gemini 2.5 Flash • Video Intelligence API</p>
        </footer>
      </div>

      {/* History Drawer */}
      <HistoryDrawer 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        onSelect={handleRestoreHistory}
      />
    </div>
  );
};

export default App;