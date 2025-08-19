type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface OutboxItem {
  id: string;
  url: string;
  method: HttpMethod;
  body?: unknown;
  createdAt: number;
}

class SyncService {
  private readonly storageKey = 'offline_outbox';

  private get isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  private readOutbox(): OutboxItem[] {
    if (!this.isBrowser) return [];
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as OutboxItem[]) : [];
    } catch {
      return [];
    }
  }

  private writeOutbox(items: OutboxItem[]): void {
    if (!this.isBrowser) return;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  async addToOutbox(url: string, method: HttpMethod, body?: unknown): Promise<void> {
    const items = this.readOutbox();
    items.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      url,
      method,
      body,
      createdAt: Date.now(),
    });
    this.writeOutbox(items);
  }

  async getSyncStatus(): Promise<{ lastSyncTimestamp: number; isOnline: boolean; pendingChanges: number }>
  {
    const items = this.readOutbox();
    return {
      lastSyncTimestamp: Date.now(),
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : false,
      pendingChanges: items.length,
    };
  }
}

export const syncService = new SyncService();

