import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, FileArchive } from 'lucide-react';
import JSZip from 'jszip';

interface DropZoneProps {
  onFileLoaded: (content: string, fileName: string) => void;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingZip, setIsLoadingZip] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    setError(null);
    setIsLoadingZip(false);

    const isTxt = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
    const isZip = file.type === 'application/zip' || 
                  file.type === 'application/x-zip-compressed' || 
                  file.name.toLowerCase().endsWith('.zip');

    if (!isTxt && !isZip) {
      setError('Please upload a valid .txt or .zip file exported from WhatsApp.');
      return;
    }

    if (isTxt) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          onFileLoaded(content, file.name);
        }
      };
      reader.readAsText(file);
    } else if (isZip) {
      setIsLoadingZip(true);
      try {
        const zip = new JSZip();
        const loadedZip = await zip.loadAsync(file);
        
        // Explicitly cast to any[] to avoid TypeScript errors accessing properties on 'unknown'
        const zipFiles = Object.values(loadedZip.files) as any[];

        // Prioritize '_chat.txt' which is standard in some WhatsApp exports, 
        // otherwise find the first likely text file that isn't a system file.
        let chatFile = zipFiles.find(f => f.name.endsWith('_chat.txt') && !f.dir);
        
        if (!chatFile) {
             chatFile = zipFiles.find(f => 
                f.name.toLowerCase().endsWith('.txt') && 
                !f.dir && 
                !f.name.startsWith('__MACOSX') && 
                !f.name.startsWith('.')
            );
        }

        if (chatFile) {
           const content = await chatFile.async('string');
           onFileLoaded(content, chatFile.name);
        } else {
           setError('No valid .txt file found inside the zip archive.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to read the zip file. It might be corrupted.');
      } finally {
        setIsLoadingZip(false);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoadingZip && fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300
          ${isDragging 
            ? 'border-green-500 bg-green-50 shadow-lg scale-[1.02]' 
            : 'border-slate-300 hover:border-green-400 hover:bg-slate-50'
          }
          ${isLoadingZip ? 'opacity-70 cursor-wait' : ''}
        `}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".txt,.zip"
          className="hidden"
          disabled={isLoadingZip}
        />
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className={`p-4 rounded-full ${isDragging ? 'bg-green-100' : 'bg-slate-100'}`}>
            {isLoadingZip ? (
                <div className="w-10 h-10 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
            ) : (
                <Upload className={`w-10 h-10 ${isDragging ? 'text-green-600' : 'text-slate-400'}`} />
            )}
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-slate-700">
              {isLoadingZip ? 'Unzipping...' : 'Upload WhatsApp Chat'}
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Drag & drop your <code>.txt</code> or <code>.zip</code> file here.
            </p>
          </div>
          {error && (
            <div className="flex items-center space-x-2 text-red-500 text-sm bg-red-50 px-3 py-1 rounded-lg mt-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex justify-center space-x-4 text-xs text-slate-400">
        <span className="flex items-center"><FileText size={12} className="mr-1"/> Supports Text Files</span>
        <span>•</span>
        <span className="flex items-center"><FileArchive size={12} className="mr-1"/> Supports Zip Archives</span>
      </div>
    </div>
  );
};

export default DropZone;