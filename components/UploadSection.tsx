import React, { useState, useRef } from 'react';
import { Upload, Video, Sparkles } from 'lucide-react';

interface UploadSectionProps {
  onAnalyze: (file: File) => void;
  isAnalyzing: boolean;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onAnalyze, isAnalyzing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('video/')) {
      alert("Please upload a video file.");
      return;
    }
    setSelectedFile(file);
  };

  const handleAnalyzeClick = () => {
    if (selectedFile) {
      onAnalyze(selectedFile);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800/50 rounded-2xl p-8 border border-slate-700 shadow-xl backdrop-blur-sm">
      
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold text-slate-200">上传视频文件</h2>
        <p className="text-slate-400 text-sm mt-2">
          支持 MP4, MOV, WEBM 格式，AI 将自动分析画面与语音
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`relative group cursor-pointer flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 ${
          dragActive
            ? "border-indigo-500 bg-indigo-500/10 scale-[1.02]"
            : selectedFile
            ? "border-emerald-500/50 bg-emerald-500/5"
            : "border-slate-700 hover:border-indigo-400 hover:bg-slate-700/30"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept="video/*"
          onChange={handleChange}
        />

        {selectedFile ? (
          <div className="text-center p-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
              <Video className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="font-medium text-emerald-400 text-lg truncate max-w-xs mx-auto">
              {selectedFile.name}
            </p>
            <p className="text-sm text-emerald-500/70 mt-1">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
            <p className="text-xs text-slate-400 mt-4 hover:text-white underline decoration-slate-600 underline-offset-4">
              点击更换视频
            </p>
          </div>
        ) : (
          <div className="text-center p-4 pointer-events-none">
            <div className="w-16 h-16 mx-auto bg-slate-700/50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Upload className="w-8 h-8 text-indigo-400" />
            </div>
            <p className="text-slate-300 font-medium text-lg">
              点击或拖拽上传视频
            </p>
            <p className="text-sm text-slate-500 mt-2">
              最大支持 200MB
            </p>
          </div>
        )}
      </div>

      {/* Action Button */}
      <button
        onClick={handleAnalyzeClick}
        disabled={!selectedFile || isAnalyzing}
        className={`mt-8 w-full py-3.5 px-6 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
          !selectedFile
            ? "bg-slate-800 cursor-not-allowed text-slate-500 border border-slate-700"
            : isAnalyzing
            ? "bg-indigo-600 cursor-wait opacity-80"
            : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-[0.98] border border-indigo-500/20"
        }`}
      >
        {isAnalyzing ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>正在分析视频内容...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span className="text-lg">开始提取脚本</span>
          </>
        )}
      </button>
    </div>
  );
};

export default UploadSection;