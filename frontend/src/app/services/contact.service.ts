import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({ providedIn: 'root' })
export class ContactService {
  constructor(private readonly http: HttpClient) {}
  send(input: { name: string; email: string; message: string }): Observable<{ success: boolean }> { return this.http.post<{ success: boolean }>(`${environment.apiUrl}/contact`, input); }
}
