import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  INotificationsResponse,
  IUnreadCountResponse,
} from '../../interceptors/notifications/notifications.interface';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private _HttpClient = inject(HttpClient);

  private getHeaders() {
    return {
      headers: {
        token: localStorage.getItem('token') ?? '',
      },
    };
  }

  getNotifications(): Observable<INotificationsResponse> {
    return this._HttpClient.get<INotificationsResponse>(
      `${environment.baseURL}/notifications`,
      this.getHeaders()
    );
  }

  getUnreadCount(): Observable<IUnreadCountResponse> {
    return this._HttpClient.get<IUnreadCountResponse>(
      `${environment.baseURL}/notifications/unread-count`,
      this.getHeaders()
    );
  }

  markAsRead(notificationId: string): Observable<any> {
    return this._HttpClient.patch(
      `${environment.baseURL}/notifications/${notificationId}/read`,
      {},
      this.getHeaders()
    );
  }

  markAllAsRead(): Observable<any> {
    return this._HttpClient.patch(
      `${environment.baseURL}/notifications/read-all`,
      {},
      this.getHeaders()
    );
  }
}
