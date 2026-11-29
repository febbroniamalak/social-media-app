import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsersService } from '../../../../core/services/users.service';

@Component({
  selector: 'app-right-side',
  imports: [FormsModule, RouterLink],
  templateUrl: './right-side.component.html',
  styleUrl: './right-side.component.css',
})
export class RightSideComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly cdr = inject(ChangeDetectorRef);

  suggestions: any[] = [];
  searchText: string = '';
  visibleCount: number = 5;

  ngOnInit(): void {
    this.usersService.getSuggestions(20).subscribe({
      next: (res) => {
        this.suggestions = res.data.suggestions ?? res.data.users ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  get filteredUsers(): any[] {
    const text = this.searchText.trim().toLowerCase();
    if (!text) return this.suggestions;

    return this.suggestions.filter(
      (u) => u.name?.toLowerCase().includes(text) || u.username?.toLowerCase().includes(text),
    );
  }

  get visibleUsers(): any[] {
    return this.filteredUsers.slice(0, this.visibleCount);
  }

  viewMore(): void {
    this.visibleCount += 5;
  }

  follow(user: any): void {
    if (user.loading) return;
    user.loading = true;

    this.usersService.followUser(user._id).subscribe({
      next: () => {
        user.isFollowing = !user.isFollowing;
        user.followersCount = (user.followersCount ?? 0) + (user.isFollowing ? 1 : -1);
        user.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        user.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
