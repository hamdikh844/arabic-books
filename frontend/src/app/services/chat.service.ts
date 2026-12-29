import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
export interface ChatSource { bookTitle: string; pageNumber?: number; excerpt?: string }
export interface ChatMessage { role: 'user' | 'assistant'; content: string; sources?: ChatSource[]; createdAt?: string }
interface Conversation { _id: string; sessionId: string; messages: ChatMessage[] }
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly base = `${environment.apiUrl}/chat`;
  constructor(private readonly http: HttpClient) {}
  send(message: string, sessionId: string): Observable<{ success: boolean; answer: string; sources: ChatSource[] }> { return this.http.post<{ success: boolean; data: { answer: string; sources: ChatSource[] } }>(this.base, { message, sessionId }).pipe(map((response) => ({ success: response.success, ...response.data }))); }
  history(sessionId: string): Observable<ChatMessage[]> { return this.http.get<{ success: boolean; data: Conversation[] }>(`${this.base}/history`, { params: { sessionId } }).pipe(map((response) => response.data.flatMap((conversation) => conversation.messages))); }
  clear(sessionId: string): Observable<{ success: boolean }> { return this.http.delete<{ success: boolean }>(`${this.base}/history/${encodeURIComponent(sessionId)}`); }
}
