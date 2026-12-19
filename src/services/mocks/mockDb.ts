import { createInitialMockState, type MockDatabaseState } from './mockSeed';
import type { AuditEvent, NotificationItem, UserRole } from '@/types/domain';

const STORAGE_KEY = 'lyra_mock_db_v1';

class MockDatabase {
  private state: MockDatabaseState;
  private listeners = new Set<() => void>();

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): MockDatabaseState {
    if (typeof window === 'undefined') {
      return createInitialMockState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialMockState();
      const parsed = JSON.parse(raw) as MockDatabaseState;
      if (!parsed?.users || !parsed?.aidNeeds) {
        return createInitialMockState();
      }
      return parsed;
    } catch {
      return createInitialMockState();
    }
  }

  private persist() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // Ignore storage quota errors in constrained environments
      }
    }
    this.listeners.forEach((fn) => fn());
  }

  public getState(): MockDatabaseState {
    return this.state;
  }

  public mutate(updater: (draft: MockDatabaseState) => void) {
    updater(this.state);
    this.persist();
  }

  public reset() {
    this.state = createInitialMockState();
    this.persist();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public appendAudit(event: Omit<AuditEvent, 'id' | 'createdAt'>) {
    this.state.auditEvents.unshift({
      ...event,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    });
  }

  public appendNotification(
    notification: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>
  ) {
    this.state.notifications.unshift({
      ...notification,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  public nextRef(prefix: string, countBase: number): string {
    return `LYRA-${prefix}-2026-${countBase + Math.floor(Math.random() * 90 + 10)}`;
  }

  public notifyRole(
    role: UserRole | 'ALL',
    category: NotificationItem['category'],
    title: string,
    message: string,
    actionRoute?: string
  ) {
    this.appendNotification({
      recipientRole: role,
      category,
      title,
      message,
      actionRoute,
    });
  }
}

export const mockDb = new MockDatabase();
