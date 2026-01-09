import React, { useState } from 'react';
import { ChatMessage } from '../types';
import { Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

interface ChatTableProps {
  messages: ChatMessage[];
}

const PAGE_SIZE = 50;

const ChatTable: React.FC<ChatTableProps> = ({ messages }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAuthor, setFilterAuthor] = useState('All');

  const authors = Array.from(new Set(messages.map(m => m.author))).filter(a => a !== 'System');

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          msg.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAuthor = filterAuthor === 'All' || msg.author === filterAuthor;
    return matchesSearch && matchesAuthor;
  });

  const totalPages = Math.ceil(filteredMessages.length / PAGE_SIZE);
  const paginatedMessages = filteredMessages.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
             <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Filter size={16} />
             </div>
             <select 
               className="pl-9 pr-8 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white appearance-none cursor-pointer"
               value={filterAuthor}
               onChange={(e) => setFilterAuthor(e.target.value)}
             >
                <option value="All">All Authors</option>
                {authors.map(author => (
                    <option key={author} value={author}>{author}</option>
                ))}
             </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing {filteredMessages.length} messages
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <div className="col-span-2">Date</div>
        <div className="col-span-2">Time</div>
        <div className="col-span-2">Author</div>
        <div className="col-span-6">Message</div>
      </div>

      {/* Table Body */}
      <div className="overflow-y-auto flex-1 custom-scrollbar">
        {paginatedMessages.length > 0 ? (
          paginatedMessages.map((msg, idx) => (
            <div 
              key={msg.id} 
              className={`grid grid-cols-12 gap-4 px-6 py-3 border-b border-slate-100 text-sm hover:bg-slate-50 transition-colors ${msg.isSystem ? 'bg-slate-50 italic text-slate-500' : ''}`}
            >
              <div className="col-span-2 text-slate-500 truncate">{msg.date}</div>
              <div className="col-span-2 text-slate-400 truncate">{msg.time}</div>
              <div className={`col-span-2 font-medium truncate ${msg.isSystem ? 'text-slate-500' : 'text-slate-700'}`}>
                {msg.author}
              </div>
              <div className="col-span-6 text-slate-800 break-words whitespace-pre-wrap">
                {msg.content}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <p>No messages found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <button
          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="p-2 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm text-slate-600 font-medium">
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages || totalPages === 0}
          className="p-2 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatTable;
