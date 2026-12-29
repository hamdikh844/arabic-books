import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Book { _id: string; title: string; description: string; coverImage?: string; category?: string; publicationDate?: string; isPublished: boolean; hasPdf?: boolean; pdfOriginalName?: string }
export interface Paginated<T> { success: boolean; data: T[]; pagination: { page: number; limit: number; total: number; pages: number } }
@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly base = `${environment.apiUrl}/books`;
  constructor(private readonly http: HttpClient) {}
  list(filters: { page?: number; limit?: number; search?: string; category?: string } = {}): Observable<Paginated<Book>> {
    let params = new HttpParams(); Object.entries(filters).forEach(([key, value]) => { if (value !== undefined && value !== '') params = params.set(key, String(value)); });
    return this.http.get<{ success: boolean; data: Book[]; pagination: Paginated<Book>['pagination'] }>(this.base, { params }).pipe(map((response) => ({ success: response.success, data: response.data, pagination: response.pagination })));
  }
  get(id: string): Observable<{ success: boolean; data: Book }> { return this.http.get<{ success: boolean; data: Book }>(`${this.base}/${id}`); }
  create(input: Partial<Book>): Observable<{ success: boolean; data: Book }> { return this.http.post<{ success: boolean; data: Book }>(this.base, input); }
  update(id: string, input: Partial<Book>): Observable<{ success: boolean; data: Book }> { return this.http.put<{ success: boolean; data: Book }>(`${this.base}/${id}`, input); }
  delete(id: string): Observable<{ success: boolean }> { return this.http.delete<{ success: boolean }>(`${this.base}/${id}`); }
  uploadPdf(id: string, file: File): Observable<{ success: boolean; data: { _id: string; title: string; hasPdf: boolean; pdfOriginalName: string } }> { const form = new FormData(); form.append('pdf', file); return this.http.post<{ success: boolean; data: { _id: string; title: string; hasPdf: boolean; pdfOriginalName: string } }>(`${this.base}/${id}/pdf`, form); }
  pdfUrl(id: string): string { return `${this.base}/${id}/pdf`; }
}
