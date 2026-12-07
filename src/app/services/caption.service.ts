import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CaptionApiResponse,
  CaptionGenerateRequest,
  CaptionGenerateResponse,
  CaptionRegenerateRequest,
  CaptionResult
} from '../models/caption.model';

/** Client for the multi-platform caption API. The OpenAI key stays on the server. */
@Injectable({ providedIn: 'root' })
export class CaptionService {
  private apiUrl = `${environment.apiBaseUrl}/api/captions`;

  constructor(private http: HttpClient) { }

  /** Captions for every selected platform; each platform succeeds or fails on its own. */
  generate(request: CaptionGenerateRequest): Observable<CaptionApiResponse<CaptionGenerateResponse>> {
    return this.http.post<CaptionApiResponse<CaptionGenerateResponse>>(`${this.apiUrl}/generate`, request);
  }

  /** One replacement caption for a single card, with a fresh optimization score. */
  regenerate(request: CaptionRegenerateRequest): Observable<CaptionApiResponse<CaptionResult>> {
    return this.http.post<CaptionApiResponse<CaptionResult>>(`${this.apiUrl}/regenerate`, request);
  }
}
