import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ContentResearchApiResult, ContentResearchRequest } from '../models/content-ideas.model';

/** Calls the Content Ideas research API. The OpenAI key never reaches the browser. */
@Injectable({ providedIn: 'root' })
export class ContentIdeasService {
  private readonly api = `${environment.apiBaseUrl}/api/contentideas`;

  constructor(private http: HttpClient) { }

  research(request: ContentResearchRequest): Observable<ContentResearchApiResult> {
    return this.http.post<ContentResearchApiResult>(`${this.api}/research`, request);
  }
}
