import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserNotification {
  _id: string;
  type: 'book_published' | 'admin_message';
  title: string;
  message: string;
  link: string;
  readAt: string | null;
  createdAt: string;
}
interface NotificationList { notifications: UserNotification[]; unreadCount: number }
interface Envelope<T> { success: boolean; data: T }

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly base = `${environment.apiUrl}/notifications`;
  readonly items = signal<UserNotification[]>([]);
  readonly unreadCount = signal(0);

  constructor(private readonly http: HttpClient) {}

  refresh(): Observable<Envelope<NotificationList>> {
    return this.http.get<Envelope<NotificationList>>(this.base).pipe(tap(({ data }) => { this.items.set(data.notifications); this.unreadCount.set(data.unreadCount); }));
  }

  markRead(id: string): Observable<Envelope<UserNotification>> {
    return this.http.patch<Envelope<UserNotification>>(`${this.base}/${id}/read`, {}).pipe(tap(({ data }) => {
      const wasUnread = this.items().some((item) => item._id === id && !item.readAt);
      this.items.update((items) => items.map((item) => item._id === id ? data : item));
      if (wasUnread) this.unreadCount.update((count) => Math.max(0, count - 1));
    }));
  }

  markAllRead(): Observable<Envelope<{ updated: number }>> {
    return this.http.patch<Envelope<{ updated: number }>>(`${this.base}/read-all`, {}).pipe(tap(() => {
      const readAt = new Date().toISOString();
      this.items.update((items) => items.map((item) => ({ ...item, readAt: item.readAt ?? readAt })));
      this.unreadCount.set(0);
    }));
  }

  clear(): void { this.items.set([]); this.unreadCount.set(0); }
}
