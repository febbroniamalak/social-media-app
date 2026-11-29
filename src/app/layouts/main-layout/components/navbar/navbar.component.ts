import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { NotificationsService } from '../../../../core/services/notifications.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {
  private readonly authService = inject(AuthService);
  readonly notificationsService = inject(NotificationsService);

  isUserMenuOpen = false;
  user: any = JSON.parse(localStorage.getItem('socialUser') ?? 'null');

  ngOnInit(): void {
    this.notificationsService.loadUnreadCount();
  }

  logOut(): void {
    this.authService.signOut();
  }
}
