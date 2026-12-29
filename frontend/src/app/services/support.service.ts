import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SupportMessage { _id: string; senderId: string; senderRole: 'user' | 'admin'; content: string; createdAt: string }
export interface SupportConversation { _id: string; userId: { _id: string; name: string; email: string } | string; messages: SupportMessage[]; updatedAt?: string }
interface Envelope<T> { success: boolean; data: T }

@Injectable({ providedIn: 'root' })
export class SupportService {
  private readonly base = `${environment.apiUrl}/support`;
  constructor(private readonly http: HttpClient) {}
  mine(): Observable<Envelope<SupportConversation>> { return this.http.get<Envelope<SupportConversation>>(`${this.base}/mine`); }
  sendMine(content: string): Observable<Envelope<SupportConversation>> { return this.http.post<Envelope<SupportConversation>>(`${this.base}/mine/messages`, { content }); }
  conversations(): Observable<Envelope<SupportConversation[]>> { return this.http.get<Envelope<SupportConversation[]>>(this.base); }
  get(userId: string): Observable<Envelope<SupportConversation>> { return this.http.get<Envelope<SupportConversation>>(`${this.base}/${userId}`); }
  reply(userId: string, content: string): Observable<Envelope<SupportConversation>> { return this.http.post<Envelope<SupportConversation>>(`${this.base}/${userId}/messages`, { content }); }
  broadcast(content: string, userIds: string[] = []): Observable<Envelope<{ sent: number }>> { return this.http.post<Envelope<{ sent: number }>>(`${this.base}/broadcast`, { content, userIds }); }
}
