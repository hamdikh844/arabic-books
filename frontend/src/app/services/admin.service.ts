import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Book } from './book.service';
export interface AdminStats { users: number; books: number; conversations: number; knowledgeChunks: number }
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly base = `${environment.apiUrl}/admin`;
  constructor(private readonly http: HttpClient) {}
  statistics(): Observable<{ success: boolean; data: AdminStats }> { return this.http.get<{ success: boolean; data: AdminStats }>(`${this.base}/statistics`); }
  users(): Observable<{ success: boolean; data: { _id: string; name: string; email: string; role: string; createdAt: string }[] }> { return this.http.get<{ success: boolean; data: { _id: string; name: string; email: string; role: string; createdAt: string }[] }>(`${this.base}/users`); }
  setRole(id: string, role: 'user' | 'admin'): Observable<unknown> { return this.http.put(`${this.base}/users/${id}/role`, { role }); }
  knowledge(): Observable<{ success: boolean; data: unknown[] }> { return this.http.get<{ success: boolean; data: unknown[] }>(`${this.base}/knowledge`); }
  uploadPdf(file: File, bookId: string): Observable<unknown> { const form = new FormData(); form.append('pdf', file); form.append('bookId', bookId); return this.http.post(`${this.base}/knowledge/upload`, form); }
  deleteKnowledge(id: string): Observable<unknown> { return this.http.delete(`${this.base}/knowledge/${id}`); }
  books(): Observable<{ success: boolean; data: Book[] }> { return this.http.get<{ success: boolean; data: Book[] }>(`${environment.apiUrl}/books/admin/all`); }
}
