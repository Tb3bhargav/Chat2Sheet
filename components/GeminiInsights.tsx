import React from 'react';
import { AiInsight } from '../types';
import { Sparkles, MessageCircle, ThumbsUp, Lightbulb, Zap, Tag } from 'lucide-react';

interface GeminiInsightsProps {
  insight: AiInsight | null;
  isLoading: boolean;
  onAnalyze: () => void;
}

const TAG_STYLES = [
  'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-300',
  'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300',
  'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 hover:border-violet-300',
  'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 hover:border-amber-300',
  'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:border-rose-300',
  'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100 hover:border-cyan-300',
  'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 hover:bg-fuchsia-100 hover:border-fuchsia-300',
  'bg-lime-50 text-lime-700 border-lime-200 hover:bg-lime-100 hover:border-lime-300',
];

const GeminiInsights: React.FC<GeminiInsightsProps> = ({ insight, isLoading, onAnalyze }) => {
  if (!insight && !isLoading) {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100 shadow-sm flex flex-col items-center text-center justify-center h-full min-h-[300px]">
        <div className="bg-white p-3 rounded-full shadow-sm mb-4">
            <Sparkles className="text-indigo-600 w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-indigo-900 mb-2">Unlock AI Insights</h3>
        <p className="text-indigo-700/80 text-sm mb-6 max-w-xs">
          Use Google's Gemini to analyze this chat. Get summaries, sentiment analysis, and topic extraction instantly.
        </p>
        <button
          onClick={onAnalyze}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-md transition-all flex items-center gap-2 transform active:scale-95"
        >
          <Sparkles size={16} />
          Analyze with Gemini
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-8 border border-indigo-100 shadow-sm flex flex-col items-center justify-center h-full min-h-[400px]">
        <div className="relative mb-6">
          <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600 animate-pulse" size={20} />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 animate-pulse">Consulting Gemini...</h3>
        <p className="text-slate-500 text-sm mt-2">Reading messages & extracting wisdom</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-indigo-100 shadow-lg overflow-hidden flex flex-col h-full">
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-yellow-300" />
            <h3 className="font-bold">Gemini Intelligence</h3>
        </div>
        <div className="text-xs bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
            AI Generated
        </div>
      </div>

      <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
        {/* Sentiment Badge */}
        <div className="flex items-center justify-between">
           <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Overall Vibe</span>
           <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
             insight?.sentiment === 'Positive' ? 'bg-green-100 text-green-700 border-green-200' :
             insight?.sentiment === 'Negative' ? 'bg-red-100 text-red-700 border-red-200' :
             'bg-slate-100 text-slate-700 border-slate-200'
           }`}>
             {insight?.sentiment}
           </span>
        </div>

        {/* Summary */}
        <div className="space-y-2">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <MessageCircle size={16} className="text-indigo-500"/> Summary
            </h4>
            <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                {insight?.summary}
            </p>
        </div>

        {/* Topics */}
        <div className="space-y-3">
             <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Lightbulb size={16} className="text-yellow-500"/> Main Topics
            </h4>
            <div className="flex flex-wrap gap-2">
                {insight?.mainTopics.map((topic, i) => {
                    const style = TAG_STYLES[i % TAG_STYLES.length];
                    return (
                        <span 
                            key={i} 
                            className={`
                                px-3 py-1.5 rounded-full text-xs font-semibold border 
                                transition-all duration-200 cursor-pointer shadow-sm
                                transform hover:-translate-y-0.5 hover:shadow-md
                                flex items-center gap-1.5
                                ${style}
                            `}
                        >
                            <Tag size={12} className="opacity-60" />
                            {topic}
                        </span>
                    );
                })}
            </div>
        </div>

         {/* Action Items */}
         {insight?.actionableItems && insight.actionableItems.length > 0 && (
            <div className="space-y-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Zap size={16} className="text-orange-500"/> Action Items
                </h4>
                <ul className="space-y-1">
                    {insight.actionableItems.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                            <span className="mt-1.5 w-1.5 h-1.5 bg-orange-400 rounded-full flex-shrink-0" />
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
         )}

         {/* Fun Fact */}
         <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-lg p-4">
             <h4 className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase mb-1">
                 <ThumbsUp size={14} /> Fun Fact
             </h4>
             <p className="text-sm text-amber-900/80 italic">
                 "{insight?.funFact}"
             </p>
         </div>
      </div>
    </div>
  );
};

export default GeminiInsights;