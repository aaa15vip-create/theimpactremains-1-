export interface StoragePathOptions {
  category?: string;
  entityId?: string;
  subfolder?: string;
  fileName?: string;
}

export function buildCanonicalStoragePath(input: string | StoragePathOptions): string {
  if (typeof input === 'string') {
    return normalizeStoragePath(input).value.path;
  }
  const category = (input.category || 'misc').replace(/[^a-zA-Z0-9_-]/g, '');
  const entityId = (input.entityId || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
  const subfolder = input.subfolder ? String(input.subfolder).replace(/[^a-zA-Z0-9_-]/g, '') : '';
  const fileName = (input.fileName || 'file').replace(/[/\\?%*:|"<>]/g, '_');
  
  const parts = [category, entityId];
  if (subfolder) parts.push(subfolder);
  parts.push(fileName);
  return parts.join('/');
}

export function normalizeStoragePath(p: string): {
  ok: boolean;
  value: { path: string; category?: string; subfolder?: string; fileName?: string };
  error?: string;
} {
  const clean = (p || '').trim().replace(/^\/+/, '');
  if (!clean) {
    return { ok: false, value: { path: '' }, error: 'Empty path' };
  }
  const parts = clean.split('/');
  return {
    ok: true,
    value: {
      path: clean,
      category: parts[0] || 'misc',
      subfolder: parts.length > 2 ? parts[2] : undefined,
      fileName: parts[parts.length - 1],
    },
  };
}

export function resolveCanonicalStoragePath(p: string): string {
  const res = normalizeStoragePath(p);
  return res.ok ? res.value.path : p;
}
