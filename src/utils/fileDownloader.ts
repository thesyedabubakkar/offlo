import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface SaveAndShareOptions {
  fileName: string;
  data: string; // UTF-8 text or Base64 string
  mimeType: string;
  isBase64?: boolean;
}

/**
 * Universal file saver & downloader for both Native Android Capacitor and Desktop/Mobile Web.
 * 
 * On Android:
 * 1. Writes the real file to device storage (Directory.Documents/Offlo and Directory.Cache).
 * 2. Launches the native Android Share & Save intent with the real file URI attached.
 * 
 * On Web:
 * 1. Creates a Blob and triggers programmatic browser download to the Downloads folder.
 */
export async function saveAndShareFile(options: SaveAndShareOptions): Promise<{ success: boolean; method: string }> {
  const { fileName, data, mimeType, isBase64 = false } = options;

  // 1. Native Android / iOS via Capacitor
  if (Capacitor.isNativePlatform()) {
    try {
      // 1a. Write to Cache so FileProvider can immediately serve it to external apps
      const cachePath = fileName;
      await Filesystem.writeFile({
        path: cachePath,
        data,
        directory: Directory.Cache,
        encoding: isBase64 ? undefined : Encoding.UTF8,
        recursive: true,
      });

      // 1b. Also write to Documents folder for persistent offline access in device file manager
      try {
        await Filesystem.writeFile({
          path: `Offlo/${fileName}`,
          data,
          directory: Directory.Documents,
          encoding: isBase64 ? undefined : Encoding.UTF8,
          recursive: true,
        });
      } catch (docErr) {
        console.warn('Could not mirror to Documents folder:', docErr);
      }

      // 1c. Get the native file URI from Cache
      const uriResult = await Filesystem.getUri({
        directory: Directory.Cache,
        path: cachePath,
      });

      // 1d. Open Native Android Share & Save Sheet with real file attachment
      await Share.share({
        title: `Offlo: ${fileName}`,
        text: `Exported ${fileName} from Offlo`,
        url: uriResult.uri,
        dialogTitle: `Save or Share ${fileName}`,
      });

      return { success: true, method: 'native-share' };
    } catch (nativeErr: any) {
      if (nativeErr?.name === 'AbortError' || nativeErr?.message?.includes('canceled')) {
        return { success: true, method: 'user-canceled' };
      }
      console.warn('Capacitor native share failed, attempting browser fallback:', nativeErr);
    }
  }

  // 2. Desktop Web or Mobile Browser Fallback
  try {
    let blob: Blob;
    if (isBase64) {
      const byteCharacters = atob(data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      blob = new Blob([byteArray], { type: mimeType });
    } else {
      blob = new Blob([data], { type: mimeType });
    }

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    return { success: true, method: 'browser-download' };
  } catch (webErr) {
    console.error('Web file download failed:', webErr);
    // Last resort: copy text to clipboard if not binary
    if (!isBase64 && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(data);
    }
    return { success: false, method: 'clipboard-fallback' };
  }
}
