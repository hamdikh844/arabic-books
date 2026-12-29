import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
export interface Author { name: string; biography: string; profileImage?: string; achievements: string[]; socialLinks: { label: string; url: string }[] }
@Injectable({ providedIn: 'root' })
export class AuthorService {
  private readonly base = `${environment.apiUrl}/author`;
  constructor(private readonly http: HttpClient) {}
  get(): Observable<{ success: boolean; data: Author | null }> { return this.http.get<{ success: boolean; data: Author | null }>(this.base); }
  update(input: Partial<Author>): Observable<{ success: boolean; data: Author }> { return this.http.put<{ success: boolean; data: Author }>(this.base, input); }
}
