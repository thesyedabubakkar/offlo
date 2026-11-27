import React, { useState, useEffect, useRef, useCallback, DragEvent, ChangeEvent } from 'react';
import {
  Upload,
  Search,
  LayoutGrid,
  List,
  Download,
  Share2,
  Trash2,
  X,
  FileText,
  Image,
  Film,
  Music,
  Archive,
  File,
  Eye,
  Copy,
  Check,
  ChevronRight,
  FolderOpen,
  Loader2,
  AlertCircle,
  Zap,
} from 'lucide-react';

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

interface UploadItem {
  fileId: string;
  fileName: string;
  chunksUploaded: number;
  totalChunks: number;
  speedMbps: number;
  chunkSizeBytes: number;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

interface FileHubProps {
  workspaceId: string;
  token: string | null;
  apiBase: string;
}

type WorkerOutMessage =
  | {
      type: 'PROGRESS';
      payload: {
        fileId: string;
        chunksUploaded: number;
        totalChunks: number;
        speedMbps: number;
        chunkSizeBytes: number;
      };
    }
  | { type: 'COMPLETE'; payload: { fileId: string } }
  | { type: 'ERROR'; payload: { fileId: string; error: string } };

interface FolderCategory {
  key: string;
  label: string;
  icon: React.ReactNode;
  mimePrefix?: string;
}

const FOLDER_CATEGORIES: FolderCategory[] = [
  { key: '/', label: 'All Files', icon: <FolderOpen size={15} /> },
  { key: 'images', label: 'Images', icon: <Image size={15} />, mimePrefix: 'image/' },
  { key: 'documents', label: 'Documents', icon: <FileText size={15} />, mimePrefix: 'application/pdf' },
  { key: 'videos', label: 'Videos', icon: <Film size={15} />, mimePrefix: 'video/' },
  { key: 'audio', label: 'Audio', icon: <Music size={15} />, mimePrefix: 'audio/' },
  { key: 'archives', label: 'Archives', icon: <Archive size={15} />, mimePrefix: 'application/zip' },
];