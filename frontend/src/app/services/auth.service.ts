import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserProfile { id: string; name: string; email: string; role: 'user' | 'admin'; profileImage?: string; biography?: string; preferredLanguage?: 'ar' | 'en' | 'fr'; createdAt?: string }
interface AuthResponse { success: boolean; data: { token: string; user: UserProfile } }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = `${environment.apiUrl}/auth`;
  readonly currentUser = signal<UserProfile | null>(this.readUser());
  constructor(private readonly http: HttpClient) {}
  register(input: { name: string; email: string; password: string }): Observable<AuthResponse> { return this.http.post<AuthResponse>(`${this.base}/register`, input).pipe(tap((response) => this.persist(response.data))); }
  login(input: { email: string; password: string }): Observable<AuthResponse> { return this.http.post<AuthResponse>(`${this.base}/login`, input).pipe(tap((response) => this.persist(response.data))); }
  profile(): Observable<{ success: boolean; data: UserProfile }> { return this.http.get<{ success: boolean; data: UserProfile }>(`${this.base}/profile`).pipe(tap((response) => { this.currentUser.set(response.data); localStorage.setItem('author-user', JSON.stringify(response.data)); })); }
  updateProfile(input: Pick<UserProfile, 'name' | 'biography' | 'preferredLanguage'>): Observable<{ success: boolean; data: UserProfile }> { return this.http.put<{ success: boolean; data: UserProfile }>(`${this.base}/profile`, input).pipe(tap((response) => { this.currentUser.set(response.data); localStorage.setItem('author-user', JSON.stringify(response.data)); })); }
  uploadProfileImage(image: File): Observable<{ success: boolean; data: UserProfile }> { const form = new FormData(); form.append('image', image); return this.http.post<{ success: boolean; data: UserProfile }>(`${this.base}/profile/image`, form).pipe(tap((response) => { this.currentUser.set(response.data); localStorage.setItem('author-user', JSON.stringify(response.data)); })); }
  profileImageUrl(image?: string): string { return image ? new URL(image, environment.apiUrl).toString() : ''; }
  logout(): void { localStorage.removeItem('author-token'); localStorage.removeItem('author-user'); this.currentUser.set(null); }
  get token(): string | null { return localStorage.getItem('author-token'); }
  private persist(data: { token: string; user: UserProfile }): void { localStorage.setItem('author-token', data.token); localStorage.setItem('author-user', JSON.stringify(data.user)); this.currentUser.set(data.user); }
  private readUser(): UserProfile | null { try { const user = localStorage.getItem('author-user'); return user ? JSON.parse(user) as UserProfile : null; } catch { return null; } }
}
