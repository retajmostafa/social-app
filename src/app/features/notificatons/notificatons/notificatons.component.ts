import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { INotification } from '../../../core/interceptors/notifications/notifications.interface';
import { NotificationsService } from '../../../core/services/notifications/notifications.service';

@Component({
  selector: 'app-notificatons',
  imports: [],
  templateUrl: './notificatons.component.html',
  styleUrl: './notificatons.component.css',
})
export class NotificatonsComponent implements OnInit {
  private _NotificationsService = inject(NotificationsService);
  private _Router = inject(Router);

  notifications = signal<INotification[]>([]);
  unreadCount = signal<number>(0);
  activeTab = signal<'all' | 'unread'>('all');
  isLoading = signal<boolean>(true);

  filteredNotifications = computed(() => {
    const list = this.notifications();
    if (this.activeTab() === 'unread') {
      return list.filter((item) => !item.isRead);
    }
    return list;
  });

  ngOnInit(): void {
    this.loadNotifications();
    this.loadUnreadCount();
  }

  loadNotifications(): void {
    this.isLoading.set(true);
    this._NotificationsService.getNotifications().subscribe({
      next: (res) => {
        const list = res.data?.notifications ?? [];
        this.notifications.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load notifications:', err);
        this.isLoading.set(false);
      },
    });
  }

  loadUnreadCount(): void {
    this._NotificationsService.getUnreadCount().subscribe({
      next: (res) => {
        this.unreadCount.set(res.data?.unreadCount ?? 0);
      },
      error: (err) => {
        console.error('Failed to load unread count:', err);
        this.unreadCount.set(
          this.notifications().filter((item) => !item.isRead).length
        );
      },
    });
  }

  setTab(tab: 'all' | 'unread'): void {
    this.activeTab.set(tab);
  }

  markAsRead(notificationId: string, event?: Event): void {
    event?.stopPropagation();
    const target = this.notifications().find((n) => n._id === notificationId);
    if (!target || target.isRead) {
      return;
    }

    this._NotificationsService.markAsRead(notificationId).subscribe({
      next: () => {
        this.notifications.update((list) =>
          list.map((item) =>
            item._id === notificationId ? { ...item, isRead: true } : item
          )
        );
        this.unreadCount.update((count) => Math.max(0, count - 1));
      },
      error: (err) => {
        console.error('Failed to mark notification as read:', err);
      },
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount() === 0) {
      return;
    }

    this._NotificationsService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.update((list) =>
          list.map((item) => ({ ...item, isRead: true }))
        );
        this.unreadCount.set(0);
      },
      error: (err) => {
        console.error('Failed to mark all notifications as read:', err);
      },
    });
  }

  openNotification(notification: INotification): void {
    if (!notification.isRead) {
      this.markAsRead(notification._id);
    }
    if (notification.entityType === 'post' && notification.entityId) {
      this._Router.navigate(['/p-details', notification.entityId]);
    }
  }

  getActionText(type: string): string {
    const normalized = (type || '').toLowerCase();
    if (normalized.includes('like')) return 'liked your post';
    if (normalized.includes('comment')) return 'commented on your post';
    if (normalized.includes('share')) return 'shared your post';
    if (normalized.includes('follow')) return 'followed you';
    return 'interacted with your activity';
  }

  getEntityPreview(notification: INotification): string {
    const entity = notification.entity;
    if (!entity) return '';
    if ('body' in entity) {
      return entity.body || '';
    }
    if ('name' in entity) {
      return entity.name || '';
    }
    return '';
  }

  getTimeAgo(dateString: string): string {
    if (!dateString) return '';
    const diffMs = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo`;
    return `${Math.floor(months / 12)}y`;
  }
}
