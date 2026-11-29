import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NotificationsService } from '../../core/services/notifications.service';

@Component({
  selector: 'app-notifications',
  imports: [DatePipe],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',
})
export class NotificationsComponent implements OnInit {
  private readonly notificationsService = inject(NotificationsService);
  private readonly cdr = inject(ChangeDetectorRef);

  notifications: any[] = [];
  tab: 'all' | 'unread' = 'all';

  get shown(): any[] {
    return this.tab === 'unread' ? this.notifications.filter((n) => !n.isRead) : this.notifications;
  }

  get unreadTotal(): number {
    return this.notifications.filter((n) => !n.isRead).length;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.notificationsService.getNotifications(1, 20).subscribe({
      next: (res) => {
        this.notifications = res.data?.notifications ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  setTab(tab: 'all' | 'unread'): void {
    this.tab = tab;
    this.cdr.detectChanges();
  }

  markRead(n: any): void {
    if (n.isRead) return;

    this.notificationsService.markAsRead(n._id).subscribe({
      next: () => {
        n.isRead = true;
        this.notificationsService.unreadCount.update((c) => Math.max(0, c - 1));
        this.cdr.detectChanges();
      },
    });
  }

  markAllRead(): void {
    if (this.unreadTotal === 0) return;

    this.notificationsService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach((n) => (n.isRead = true));
        this.notificationsService.unreadCount.set(0);
        this.cdr.detectChanges();
      },
    });
  }
}
