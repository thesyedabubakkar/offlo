// ─── Message Types ────────────────────────────────────────────────────────────

type InMessage =
  | {
      type: 'START_UPLOAD';
      payload: {
        fileId: string;
        file: File;
        apiBase: string;
        token: string;
        chunkCount: number;
      };
    }
  | { type: 'CANCEL' };

type OutMessage =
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

// ─── IndexedDB Helpers ────────────────────────────────────────────────────────

const DB_NAME = 'offlo-uploads';
const DB_VERSION = 1;
const STORE_NAME = 'progress';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getChunksDone(fileId: string): Promise<Set<number>> {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(fileId);
    req.onsuccess = () => {
      const val: number[] | undefined = req.result;
      resolve(new Set(val ?? []));
    };
    req.onerror = () => resolve(new Set());
  });
}

async function saveChunkDone(fileId: string, index: number): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(fileId);
    getReq.onsuccess = () => {
      const existing: number[] = getReq.result ?? [];
      if (!existing.includes(index)) existing.push(index);
      const putReq = store.put(existing, fileId);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

async function clearProgress(fileId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).delete(fileId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// ─── Chunk Size Adaptation ────────────────────────────────────────────────────

function adaptChunkSize(speedMbps: number): number {
  if (speedMbps < 5) return 1_048_576;      // 1 MB
  if (speedMbps < 50) return 5_242_880;     // 5 MB
  if (speedMbps < 200) return 20_971_520;   // 20 MB
  return 52_428_800;                         // 50 MB
}

// ─── Compressibility Check ────────────────────────────────────────────────────

const COMPRESSIBLE_RE =
  /text\/|application\/pdf|application\/.*word|application\/.*sheet|application\/.*document/;

// ─── Fetch with Retry ─────────────────────────────────────────────────────────

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        // Exponential backoff: 500ms, 1000ms, 2000ms
        await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

// ─── Main Upload Logic ────────────────────────────────────────────────────────

let cancelled = false;

async function runUpload(
  fileId: string,
  file: File,
  apiBase: string,
  token: string,
  chunkCount: number
): Promise<void> {
  cancelled = false;

  // ── Step 1: Probe chunk 0 with default 5 MB chunk to measure speed ─────────
  const DEFAULT_CHUNK = 5_242_880; // 5 MB
  let chunkSize = DEFAULT_CHUNK;
  let chunksUploaded = 0;
  let speedMbps = 0;

  const compressible = COMPRESSIBLE_RE.test(file.type);

  async function buildBody(
    start: number,
    end: number
  ): Promise<{ body: BodyInit; headers: Record<string, string> }> {
    const blob = file.slice(start, end);
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (compressible && typeof CompressionStream !== 'undefined') {
      const cs = new CompressionStream('gzip');
      const stream = blob.stream().pipeThrough(cs);
      const compressed = await new Response(stream).blob();
      headers['Content-Encoding'] = 'gzip';
      return { body: compressed, headers };
    }
    return { body: blob, headers };
  }

  // Probe chunk 0
  {
    const start = 0;
    const end = Math.min(DEFAULT_CHUNK, file.size);
    const probeSize = end - start;
    const t0 = performance.now();
    const { body, headers } = await buildBody(start, end);
    await fetchWithRetry(
      `${apiBase}/api/files.php?action=chunk&file_id=${fileId}&chunk_index=0`,
      { method: 'POST', body, headers }
    );
    const elapsed = (performance.now() - t0) / 1000; // seconds
    speedMbps = (probeSize * 8) / elapsed / 1_000_000;
    chunkSize = adaptChunkSize(speedMbps);
    await saveChunkDone(fileId, 0);
    chunksUploaded++;
    self.postMessage({
      type: 'PROGRESS',
      payload: { fileId, chunksUploaded, totalChunks: chunkCount, speedMbps, chunkSizeBytes: chunkSize },
    } as OutMessage);
  }

  if (cancelled) return;

  // ── Step 2: Load resume state from IndexedDB ───────────────────────────────
  const doneSet = await getChunksDone(fileId);

  // ── Step 3: Upload remaining chunks in parallel pool (max 8) ───────────────
  async function uploadChunk(index: number): Promise<void> {
    if (cancelled) return;
    const start = index * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const { body, headers } = await buildBody(start, end);
    await fetchWithRetry(
      `${apiBase}/api/files.php?action=chunk&file_id=${fileId}&chunk_index=${index}`,
      { method: 'POST', body, headers }
    );
    await saveChunkDone(fileId, index);
    chunksUploaded++;
    self.postMessage({
      type: 'PROGRESS',
      payload: { fileId, chunksUploaded, totalChunks: chunkCount, speedMbps, chunkSizeBytes: chunkSize },
    } as OutMessage);
  }

  const queue = [...Array(chunkCount).keys()].filter((i) => !doneSet.has(i));
  const pool: Promise<void>[] = [];

  for (const idx of queue) {
    if (cancelled) break;
    const p = uploadChunk(idx).then(() => {
      const pos = pool.indexOf(p);
      if (pos !== -1) pool.splice(pos, 1);
    });
    pool.push(p);
    if (pool.length >= 8) await Promise.race(pool);
  }

  await Promise.all(pool);

  if (cancelled) return;

  // ── Step 4: Finalise ───────────────────────────────────────────────────────
  await clearProgress(fileId);
  self.postMessage({ type: 'COMPLETE', payload: { fileId } } as OutMessage);
}

// ─── Message Handler ──────────────────────────────────────────────────────────

self.onmessage = async (event: MessageEvent<InMessage>) => {
  const msg = event.data;

  if (msg.type === 'CANCEL') {
    cancelled = true;
    return;
  }

  if (msg.type === 'START_UPLOAD') {
    const { fileId, file, apiBase, token, chunkCount } = msg.payload;
    try {
      await runUpload(fileId, file, apiBase, token, chunkCount);
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      self.postMessage({
        type: 'ERROR',
        payload: { fileId, error },
      } as OutMessage);
    }
  }
};

export {};
