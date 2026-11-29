import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly httpClient = inject(HttpClient);

  readonly unreadCount = signal(0);

  getNotifications(page: number = 1, limit: number = 20): Observable<any> {
    return this.httpClient.get(environment.baseUrl + `/notifications?page=${page}&limit=${limit}`);
  }

  loadUnreadCount(): void {
    this.httpClient.get<any>(environment.baseUrl + '/notifications/unread-count').subscribe({
      next: (res) => this.unreadCount.set(res.data?.unreadCount ?? res.data?.count ?? 0),
    });
  }

  markAsRead(id: string): Observable<any> {
    return this.httpClient.patch(environment.baseUrl + `/notifications/${id}/read`, {});
  }

  markAllAsRead(): Observable<any> {
    return this.httpClient.patch(environment.baseUrl + '/notifications/read-all', {});
  }
}
