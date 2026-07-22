import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Comment, CreateCommentPayload } from '../models/interfaces';

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private http: HttpClient) {}

  getComments(activityId: string) {
    return this.http.get<Comment[]>(`${environment.apiUrl}/activities/${activityId}/comments`);
  }

  addComment(activityId: string, payload: CreateCommentPayload) {
    return this.http.post<Comment>(`${environment.apiUrl}/activities/${activityId}/comments`, payload);
  }
}
