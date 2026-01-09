import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, RefreshCw, MessageSquare } from 'lucide-react';
import DropZone from './components/DropZone';
import ChatTable from './components/ChatTable';
import GeminiInsights from './components/GeminiInsights';
import { parseWhatsAppChat, exportToCSV } from './services/whatsappParser';
import { analyzeChatWithGemini } from './services/geminiService';
import { ChatMessage, ChatStats, ParseStatus, AiInsight, AiStatus } from './types';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [parseStatus, setParseStatus] = useState<ParseStatus>(ParseStatus.IDLE);
  const [fileName, setFileName] = useState<string>('');
  
  const [aiInsight, setAiInsight] = useState<AiInsight | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatus>(AiStatus.IDLE);

  // Check for API key presence
  const hasApiKey = !!process.env.API_KEY;

  const handleFileLoaded = (content: string, name: string) => {
    setParseStatus(ParseStatus.PARSING);
    setFileName(name);
    
    // Tiny timeout to let UI show loading state
    setTimeout(() => {
      try {
        const { messages: parsedMessages, stats: parsedStats } = parseWhatsAppChat(content);
        setMessages(parsedMessages);
        setStats(parsedStats);
        setParseStatus(ParseStatus.SUCCESS);
        
        // Reset AI state on new file
        setAiInsight(null);
        setAiStatus(AiStatus.IDLE);
      } catch (error) {
        console.error("Parse error:", error);
        setParseStatus(ParseStatus.ERROR);
      }
    }, 500);
  };

  const handleExport = () => {
    if (messages.length > 0) {
      exportToCSV(messages);
    }
  };

  const handleAnalyze = async () => {
    if (messages.length === 0) return;
    
    setAiStatus(AiStatus.LOADING);
    try {
      const insight = await analyzeChatWithGemini(messages);
      setAiInsight(insight);
      setAiStatus(AiStatus.SUCCESS);
    } catch (e) {
      console.error(e);
      setAiStatus(AiStatus.ERROR);
      alert("Failed to analyze with Gemini. Please try again.");
    }
  };

  const handleReset = () => {
    setMessages([]);
    setStats(null);
    setParseStatus(ParseStatus.IDLE);
    setAiInsight(null);
    setAiStatus(AiStatus.IDLE);
    setFileName('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-green-500 p-2 rounded-lg">
              <MessageSquare className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 leading-tight">Chat2Sheet</h1>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">AI Powered Parser</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!hasApiKey && (
              <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded border border-red-100">
                API Key Missing
              </span>
            )}
            {parseStatus === ParseStatus.SUCCESS && (
              <>
                 <button 
                  onClick={handleReset}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Upload New File"
                >
                  <RefreshCw size={20} />
                </button>
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-all shadow-md active:transform active:scale-95"
                >
                  <Download size={16} />
                  <span>Export CSV</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {parseStatus === ParseStatus.IDLE && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
                Turn your chats into <span className="text-green-600">Insights</span>
              </h2>
              <p className="text-lg text-slate-600 max-w-xl mx-auto">
                Upload your WhatsApp export file. We'll parse it into a clean spreadsheet format and use <span className="font-semibold text-indigo-600">Gemini AI</span> to uncover hidden trends.
              </p>
            </div>
            <DropZone onFileLoaded={handleFileLoaded} />
          </div>
        )}

        {parseStatus === ParseStatus.PARSING && (
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-semibold text-slate-700">Processing your chat...</h3>
          </div>
        )}

        {parseStatus === ParseStatus.SUCCESS && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Left Column: Stats & Data Table */}
            <div className="lg:col-span-2 space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Messages</div>
                  <div className="text-2xl font-bold text-slate-800">{stats?.totalMessages.toLocaleString()}</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Participants</div>
                  <div className="text-2xl font-bold text-slate-800">{stats?.participants.length}</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                   <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Date Range</div>
                   <div className="text-xs font-medium text-slate-700 mt-2 truncate">{stats?.dateRange.start}</div>
                   <div className="text-xs font-medium text-slate-500 truncate">- {stats?.dateRange.end}</div>
                </div>
              </div>

              {/* Data Table */}
              <div className="space-y-2">
                 <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <FileSpreadsheet className="text-green-600" size={20}/>
                        Parsed Data
                    </h3>
                    <span className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-1 rounded">
                        {fileName}
                    </span>
                 </div>
                 <ChatTable messages={messages} />
              </div>
            </div>

            {/* Right Column: AI Insights */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 h-[600px]">
                <GeminiInsights 
                    insight={aiInsight} 
                    isLoading={aiStatus === AiStatus.LOADING}
                    onAnalyze={handleAnalyze} 
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
