import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LogEntry } from '../models';

@Injectable({ providedIn: 'root' })
export class LogsService {
  private readonly baseUrl = `${environment.apiUrl}/logs`;

  constructor(private readonly http: HttpClient) {}

  // El backend exige UMG_User_ID por query param y rol Admin; sin eso
  // responde 403.
  listar(umgUserId: number): Promise<LogEntry[]> {
    const params = new HttpParams().set('UMG_User_ID', umgUserId);
    return firstValueFrom(this.http.get<LogEntry[]>(`${this.baseUrl}/`, { params }));
  }
}
