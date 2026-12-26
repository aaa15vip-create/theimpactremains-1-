import React from 'react';

export function lazyWithRetry<T extends React.ComponentType<any>>(
  componentImporter: () => Promise<{ default: T }>,
  _chunkName?: string
): React.LazyExoticComponent<T> {
  return React.lazy(() =>
    componentImporter().catch((error) => {
      if (isDynamicImportError(error)) {
        clearDevServiceWorkersAndCaches().catch(() => {});
      }
      throw error;
    })
  );
}

export async function clearDevServiceWorkersAndCaches(): Promise<void> {
  if (typeof window === 'undefined') return;
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const registration of registrations) {
        await registration.unregister();
      }
    } catch {
      // Ignore
    }
  }
  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      for (const key of keys) {
        await caches.delete(key);
      }
    } catch {
      // Ignore
    }
  }
}

export function isDynamicImportError(error: any): boolean {
  const message = error?.message || String(error);
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('error loading dynamically imported module') ||
    message.includes('Dynamically imported module')
  );
}
