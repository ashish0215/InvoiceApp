import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AgentChatRequest, AgentChatResponse } from '../models/agent.model';

@Injectable({ providedIn: 'root' })
export class AgentService {
  private baseUrl = (window.location.hostname === 'localhost') ? 'http://localhost:5062/api' : '/api';

  constructor(private http: HttpClient) {}

  chat(request: AgentChatRequest): Observable<AgentChatResponse> {
    return this.http.post<AgentChatResponse>(`${this.baseUrl}/agent/chat`, request);
  }
}
