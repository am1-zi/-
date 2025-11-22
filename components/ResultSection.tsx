import React, { useState } from 'react';
import { ScriptAnalysisResult } from '../types';
import { FileText, Video, Copy, Check, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ResultSectionProps {
  result: ScriptAnalysisResult;
}

const ResultSection: React.FC<ResultSectionProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'transcript' | 'script'>('script');
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatScriptForCopy = () => {
    return result.shooting_script.map(scene => 
      `[${scene.time}] 画面: ${scene.visual} | 镜头: ${scene.camera} | 音频: ${scene.audio}`
    ).join('\n\n');
  };

  const handleExportExcel = () => {
    // 1. Prepare Script Data with clear headers
    const scriptData = result.shooting_script.map(scene => ({
      "时间 (Time)": scene.time,
      "画面 (Visual)": scene.visual,
      "镜头 (Camera)": scene.camera,
      "口播/音效 (Audio)": scene.audio
    }));

    // 2. Create Worksheets
    const wb = XLSX.utils.book_new();

    // Sheet 1: Shooting Script
    const wsScript = XLSX.utils.json_to_sheet(scriptData);
    // Set column widths
    wsScript['!cols'] = [
      { wch: 10 }, // Time
      { wch: 50 }, // Visual
      { wch: 15 }, // Camera
      { wch: 50 }  // Audio
    ];
    XLSX.utils.book_append_sheet(wb, wsScript, "拍摄脚本");

    // Sheet 2: Transcript
    if (result.transcript) {
        const transcriptData = [
            { "Content": "完整口播文案" },
            { "Content": result.transcript }
        ];
        const wsTranscript = XLSX.utils.json_to_sheet(transcriptData, { skipHeader: true });
        wsTranscript['!cols'] = [{ wch: 100 }];
        XLSX.utils.book_append_sheet(wb, wsTranscript, "口播文案");
    }
    
    // Sheet 3: Summary & Metadata
    if (result.summary) {
        const summaryRows = [
             { "项目": "视频摘要", "内容": result.summary },
             { "项目": "标题建议", "内容": result.title_suggestions?.join('; ') || '' }
        ];
        const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
        wsSummary['!cols'] = [{ wch: 20 }, { wch: 80 }];
        XLSX.utils.book_append_sheet(wb, wsSummary, "摘要与标题");
    }

    // 3. Export File
    const fileName = `script_analysis_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 animate-fadeInUp pb-12">
      
      {/* Summary Card */}
      {result.summary && (
        <div className="bg-slate-800/50 border border-indigo-500/30 rounded-xl p-6 mb-6 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl -z-10"></div>
          <h3 className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            视频核心摘要
          </h3>
          <p className="text-slate-200 text-lg leading-relaxed font-light">{result.summary}</p>
          
          {result.title_suggestions && result.title_suggestions.length > 0 && (
            <div className="mt-5 pt-5 border-t border-slate-700/50">
              <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">爆款标题推荐</p>
              <div className="flex flex-wrap gap-2">
                 {result.title_suggestions.map((title, idx) => (
                   <span key={idx} className="px-3 py-1.5 bg-slate-700/50 text-indigo-300 text-sm rounded-lg border border-slate-600 hover:border-indigo-500/50 transition-colors">
                     {title}
                   </span>
                 ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl ring-1 ring-slate-800">
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab('script')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === 'script'
                ? 'bg-slate-800 text-indigo-400 border-b-2 border-indigo-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Video className="w-4 h-4" />
            拍摄脚本 (Shooting Script)
          </button>
          <button
            onClick={() => setActiveTab('transcript')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === 'transcript'
                ? 'bg-slate-800 text-emerald-400 border-b-2 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            口播文案 (Transcript)
          </button>
        </div>

        <div className="p-0 min-h-[400px]">
          {activeTab === 'script' ? (
            <div className="flex flex-col h-full">
              <div className="bg-slate-800/30 px-6 py-3 flex justify-between items-center border-b border-slate-800/50">
                <span className="text-xs text-slate-500">
                  共 {result.shooting_script.length} 个镜头
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleExportExcel}
                    className="flex items-center gap-2 text-xs bg-emerald-600/90 hover:bg-emerald-500 px-3 py-1.5 rounded-md text-white transition-colors border border-emerald-500/50 shadow-lg shadow-emerald-900/20"
                  >
                    <FileSpreadsheet className="w-3 h-3" />
                    导出 Excel (文本)
                  </button>
                  <button 
                    onClick={() => handleCopy(formatScriptForCopy(), 'script')}
                    className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md text-slate-300 transition-colors border border-slate-700"
                  >
                    {copied === 'script' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    {copied === 'script' ? '已复制' : '复制文本'}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/50 text-xs uppercase tracking-wider">
                      <th className="py-4 px-6 text-slate-500 font-medium w-24">时间</th>
                      <th className="py-4 px-6 text-slate-500 font-medium">画面描述 (Visual)</th>
                      <th className="py-4 px-6 text-slate-500 font-medium w-32">镜头 (Camera)</th>
                      <th className="py-4 px-6 text-slate-500 font-medium w-1/3">口播/音效 (Audio)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {result.shooting_script.map((scene, index) => (
                      <tr key={index} className="group hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-6 text-indigo-400 font-mono text-xs align-top whitespace-nowrap pt-5">
                          {scene.time}
                        </td>
                        <td className="py-4 px-6 text-slate-300 align-top leading-relaxed text-sm">
                          {scene.visual}
                        </td>
                        <td className="py-4 px-6 align-top">
                          {scene.camera && (
                            <span className="inline-block bg-amber-900/20 text-amber-400/90 px-2 py-1 rounded text-xs border border-amber-500/10 whitespace-nowrap">
                              {scene.camera}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-emerald-300/90 align-top leading-relaxed italic text-sm border-l border-slate-800/50 bg-slate-900/20">
                          "{scene.audio}"
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="relative">
               <div className="bg-slate-800/30 px-6 py-3 flex justify-end items-center border-b border-slate-800/50">
                <button 
                  onClick={() => handleCopy(result.transcript, 'transcript')}
                  className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md text-slate-300 transition-colors border border-slate-700"
                >
                  {copied === 'transcript' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  {copied === 'transcript' ? '已复制' : '复制全部文案'}
                </button>
              </div>
              <div className="p-8">
                <div className="p-6 bg-slate-800/30 rounded-xl border border-slate-700/50">
                  <p className="text-base text-slate-200 leading-loose whitespace-pre-wrap font-light">
                    {result.transcript}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultSection;
