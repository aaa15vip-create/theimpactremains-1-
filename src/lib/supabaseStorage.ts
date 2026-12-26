import { auth } from './firebase';

export type SupabaseUploadState = 'idle' | 'uploading' | 'running' | 'paused' | 'success' | 'error';

export interface SupabaseUploadProgressInfo {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
  state: SupabaseUploadState;
}

export interface SupabaseUploadHandle {
  promise: Promise<{ downloadUrl: string; storagePath: string }>;
  cancel: () => boolean;
  pause: () => boolean;
  resume: () => boolean;
  then?: any;
  catch?: any;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export function uploadFileToSupabaseStorage(
  arg1: any,
  arg2?: any,
  arg3?: any,
  arg4?: any,
  arg5?: any
): SupabaseUploadHandle {
  let file: File | Blob;
  let category = 'misc';
  let bookId = 'general';
  let customPath: string | undefined;
  let onProgress: any;

  if (arg1 && typeof arg1 === 'string' && (arg2 instanceof File || arg2 instanceof Blob)) {
    customPath = arg1;
    file = arg2;
    onProgress = arg4 || arg5;
  } else if (arg1 && typeof arg1 === 'object' && !(arg1 instanceof File || arg1 instanceof Blob)) {
    file = arg1.file;
    category = arg1.category || 'misc';
    bookId = arg1.bookId || 'general';
    customPath = arg1.customPath;
    onProgress = arg1.onProgress;
  } else {
    file = arg1;
    category = arg2 || 'misc';
    bookId = arg3 || 'general';
    customPath = arg4;
    onProgress = arg5;
  }

  const totalBytes = file?.size || 1000;
  let aborted = false;
  let paused = false;

  const cancel = () => { aborted = true; return true; };
  const pause = () => { paused = true; return true; };
  const resume = () => { paused = false; return true; };

  const promise = (async () => {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw Object.assign(new Error('إعدادات Supabase غير مكتملة في متغيرات البيئة.'), { code: 'storage/config-missing' });
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw Object.assign(new Error('يجب تسجيل الدخول عبر حساب مدير أو مالك لرفع الملفات.'), { code: 'storage/not-signed-in' });
    }

    const token = await currentUser.getIdToken(true).catch(() => null);
    if (!token) {
      throw Object.assign(new Error('تعذر استخراج رمز المصادقة من Firebase.'), { code: 'storage/unauthenticated' });
    }

    const fileName = (file instanceof File ? file.name : '') || `file-${Date.now()}`;
    const subfolder = category === 'cover' ? 'cover' : category === 'pdf' ? 'pdf' : category === 'pages' ? 'pages' : 'misc';
    const storagePath = customPath || `books/${bookId}/${subfolder}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const functionUrl = `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/library-storage`;

    if (onProgress) {
      onProgress({ bytesTransferred: 0, totalBytes, percentage: 0, state: 'running' });
    }

    const formData = new FormData();
    formData.append('action', 'upload');
    formData.append('bucket', 'library-files');
    formData.append('path', storagePath);
    formData.append('file', file, fileName);

    if (aborted) {
      throw Object.assign(new Error('تم إلغاء الرفع.'), { code: 'storage/canceled' });
    }

    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': SUPABASE_ANON_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      let errJson: any = {};
      try {
        errJson = JSON.parse(errText);
      } catch {
        // ignored
      }
      throw Object.assign(new Error(errJson.error || errText || `HTTP error ${response.status}`), {
        code: response.status === 401 ? 'storage/unauthorized' : 'storage/server-error',
      });
    }

    const data = await response.json();
    if (onProgress) {
      onProgress({ bytesTransferred: totalBytes, totalBytes, percentage: 100, state: 'success' });
    }

    const downloadUrl = data.publicUrl || data.downloadUrl || `${SUPABASE_URL}/storage/v1/object/public/library-files/${storagePath}`;
    return { downloadUrl, storagePath };
  })();

  const handle: SupabaseUploadHandle = {
    promise,
    cancel,
    pause,
    resume,
    then: (onFulfilled: any, onRejected: any) => promise.then(onFulfilled, onRejected),
    catch: (onRejected: any) => promise.catch(onRejected),
  };

  return handle;
}

export async function deleteFileFromSupabaseStorage(storagePath: string): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !storagePath) return;

  const currentUser = auth.currentUser;
  if (!currentUser) return;

  const token = await currentUser.getIdToken().catch(() => null);
  if (!token) return;

  const functionUrl = `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/library-storage`;

  await fetch(functionUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'delete',
      bucket: 'library-files',
      path: storagePath,
    }),
  }).catch(() => {});
}

export function isSupabaseStoragePath(pathOrUrl: string): boolean {
  if (!pathOrUrl) return false;
  return pathOrUrl.includes('library-files') || pathOrUrl.includes('supabase.co');
}

export function extractSupabaseStoragePathFromUrl(url: string): string {
  if (!url) return '';
  try {
    const parts = url.split('/library-files/');
    if (parts.length > 1) {
      return decodeURIComponent(parts[1].split('?')[0]);
    }
  } catch {
    // ignore
  }
  return url;
}

export async function signSupabaseReadUrls(paths: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (!SUPABASE_URL) return map;
  for (const p of paths) {
    const cleanPath = p.replace(/^\/+/, '');
    const url = `${SUPABASE_URL}/storage/v1/object/public/library-files/${cleanPath}`;
    map.set(p, url);
    map.set(cleanPath, url);
  }
  return map;
}
