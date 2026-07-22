import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ActivityDetail, ActivityFilters, ActivitySummary, CreateActivityPayload } from '../models/interfaces';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  constructor(private http: HttpClient) {}

  getActivities(filters: ActivityFilters) {
    let params = new HttpParams();
    if (filters.sport) params = params.set('sport', filters.sport);
    if (filters.city) params = params.set('city', filters.city);
    if (filters.date) params = params.set('date', filters.date);
    if (filters.difficulty) params = params.set('difficulty', filters.difficulty);
    if (filters.timeOfDay) params = params.set('timeOfDay', filters.timeOfDay);
    if (filters.spacesAvailable) params = params.set('spacesAvailable', 'true');
    if (filters.freePaid) params = params.set('freePaid', filters.freePaid);
    if (filters.visibility) params = params.set('visibility', filters.visibility);
    return this.http.get<ActivitySummary[]>(`${environment.apiUrl}/activities`, { params });
  }

  getActivity(id: string) {
    return this.http.get<ActivityDetail>(`${environment.apiUrl}/activities/${id}`);
  }

  createActivity(payload: CreateActivityPayload) {
    return this.http.post<ActivityDetail>(`${environment.apiUrl}/activities`, payload);
  }

  joinActivity(id: string) {
    return this.http.post<{ participantCount: number; waitlistCount: number; waitlisted: boolean }>(
      `${environment.apiUrl}/activities/${id}/join`,
      {}
    );
  }

  leaveActivity(id: string) {
    return this.http.post<{ participantCount: number; waitlistCount: number }>(
      `${environment.apiUrl}/activities/${id}/leave`,
      {}
    );
  }
}
