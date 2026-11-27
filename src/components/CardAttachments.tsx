import React, { useState, useEffect, useCallback } from 'react';

interface FileRecord {
  id: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  folder: string;
  card_id: string | null;
  share_enabled: boolean;
  share_token: string | null;
  uploader_id: string;
  download_count: number;
  created_at: string;
  has_thumb: boolean;
}

interface CardAttachmentsProps {
  cardId: string;
  workspaceId: string;
  userId: string;
  apiBase: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(mime: string): string {
  if (mime.startsWith('image/')) return '🖼️';
  if (mime.startsWith('video/')) return '🎬';
  if (mime.startsWith('audio/')) return '🎵';
  if (mime === 'application/pdf') return '📄';
  if (mime.includes('word')) return '📝';
  if (mime.includes('sheet') || mime.includes('excel')) return '📊';
  if (mime.includes('presentation') || mime.includes('powerpoint')) return '📑';
  if (mime.includes('zip') || mime.includes('archive')) return '📦';
  return '📁';
}

const CardAttachments: React.FC<CardAttachmentsProps> = ({ cardId, workspaceId, userId, apiBase }) => {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadName, setUploadName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const loadFiles = useCallback(async () => {
    try {
      const res = await fetch(
        `${apiBase}/api/files.php?action=list&workspace_id=${encodeURIComponent(workspaceId)}&card_id=${encodeURIComponent(cardId)}&user_id=${encodeURIComponent(userId)}`
      );
      const data = await res.json();
      if (data.success) setFiles(data.files || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [cardId, workspaceId, userId, apiBase]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const uploadFile = async (file: File) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadName(file.name);

    try {
      const chunkSize = 5 * 1024 * 1024; // 5MB chunks
      const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));

      // Init upload
      const initRes = await fetch(`${apiBase}/api/files.php?action=init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          workspace_id: workspaceId,
          card_id: cardId,
          original_name: file.name,
          mime_type: file.type || 'application/octet-stream',
          size_bytes: file.size,
          chunk_count: totalChunks,
        }),
      });
      const initData = await initRes.json();
      if (!initData.success) throw new Error(initData.error || 'Upload init failed');

      const { file_id } = initData;

      // Upload chunks sequentially
      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);

        const formData = new FormData();
        formData.append('user_id', userId);

        await fetch(
          `${apiBase}/api/files.php?action=chunk&file_id=${encodeURIComponent(file_id)}&chunk_index=${i}`,
          { method: 'POST', body: chunk }
        );

        setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
      }

      await loadFiles();
    } catch (err) {
      console.error('[Offlo Files] Upload failed:', err);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadName('');
    }
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    Array.from(fileList).forEach(f => uploadFile(f));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDelete = async (file: FileRecord) => {
    if (!confirm(`Delete "${file.original_name}"?`)) return;
    try {
      await fetch(`${apiBase}/api/files.php?action=delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_id: file.id, user_id: userId }),
      });
      setFiles(prev => prev.filter(f => f.id !== file.id));
    } catch {
      // silent
    }
  };

  const handleDownload = (file: FileRecord) => {
    window.open(
      `${apiBase}/api/files.php?action=download&file_id=${encodeURIComponent(file.id)}&user_id=${encodeURIComponent(userId)}`,
      '_blank'
    );
  };

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <span>📎</span>
          <span>Attachments</span>
          {files.length > 0 && (
            <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded-full">{files.length}</span>
          )}
        </h4>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1 disabled:opacity-50"
        >
          <span>＋</span> Attach file
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      <div
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed transition-all duration-200 ${
          isDragging
            ? 'border-violet-500 bg-violet-900/20'
            : 'border-gray-700 hover:border-gray-600'
        }`}
      >
        {loading ? (
          <div className="flex items-center justify-center h-16">
            <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : files.length === 0 && !uploading ? (
          <div className="flex flex-col items-center justify-center h-16 text-gray-500 text-xs gap-1">
            <span className="text-xl">📁</span>
            <span>Drop files here or click <span className="text-violet-400">Attach file</span></span>
          </div>
        ) : (
          <div className="p-2 space-y-1.5">
            {files.map(file => (
              <div
                key={file.id}
                className="flex items-center gap-3 p-2 rounded-lg bg-gray-800/60 hover:bg-gray-800 group transition-colors"
              >
                {/* Thumbnail or icon */}
                <div className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center bg-gray-700 overflow-hidden">
                  {file.has_thumb ? (
                    <img
                      src={`${apiBase}/api/files.php?action=thumb&file_id=${encodeURIComponent(file.id)}&user_id=${encodeURIComponent(userId)}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg">{getFileIcon(file.mime_type)}</span>
                  )}
                </div>

                {/* Name + size */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-200 truncate">{file.original_name}</p>
                  <p className="text-xs text-gray-500">{formatBytes(file.size_bytes)}</p>
                </div>

                {/* Actions — show on hover */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDownload(file)}
                    title="Download"
                    className="p-1.5 rounded text-gray-400 hover:text-violet-400 hover:bg-gray-700 transition-colors text-xs"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => handleDelete(file)}
                    title="Delete"
                    className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-colors text-xs"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload progress bar */}
        {uploading && (
          <div className="px-3 pb-3 pt-1">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
              <span className="truncate max-w-[180px]">⬆ {uploadName}</span>
              <span className="font-mono">{uploadProgress}%</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CardAttachments;
