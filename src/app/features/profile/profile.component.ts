import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UsersService } from '../../core/services/users.service';
import { PostService } from '../../core/services/post.service';
import { CommentsPostComponent } from '../feed/components/feed-content/comments-post/comments-post.component';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink, CommentsPostComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly postService = inject(PostService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  user: any = JSON.parse(localStorage.getItem('socialUser') ?? 'null');
  viewedId: string = '';
  profile: any = null;

  activeTab: 'posts' | 'saved' = 'posts';
  posts: any[] = [];
  savedPosts: any[] = [];
  isUploading = false;
  followLoading = false;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.viewedId = params.get('id') ?? this.user._id;
      this.load();
    });
  }

  get isOwn(): boolean {
    return this.viewedId === this.user._id;
  }

  get shown(): any {
    return this.profile ?? (this.isOwn ? this.user : null);
  }

  get currentList(): any[] {
    return this.activeTab === 'posts' ? this.posts : this.savedPosts;
  }

  load(): void {
    this.profile = null;
    this.posts = [];
    this.savedPosts = [];
    this.activeTab = 'posts';

    const request = this.isOwn
      ? this.usersService.getMyProfile()
      : this.usersService.getUserProfile(this.viewedId);

    request.subscribe({
      next: (res) => {
        this.profile = res.data.user ?? res.data.profile ?? res.data;

        if (this.isOwn && this.profile?.photo) {
          const stored = JSON.parse(localStorage.getItem('socialUser') ?? '{}');
          localStorage.setItem(
            'socialUser',
            JSON.stringify({ ...stored, photo: this.profile.photo }),
          );
        }
        this.cdr.detectChanges();
      },
    });

    this.usersService.getUserPosts(this.viewedId).subscribe({
      next: (res) => {
        this.posts = res.data.posts ?? [];
        this.cdr.detectChanges();
      },
    });

    if (this.isOwn) {
      this.usersService.getBookmarks().subscribe({
        next: (res) => {
          this.savedPosts = res.data.bookmarks ?? res.data.posts ?? [];
          this.cdr.detectChanges();
        },
      });
    }
  }

  toggleFollow(): void {
    if (!this.profile || this.followLoading) return;
    this.followLoading = true;

    this.usersService.followUser(this.viewedId).subscribe({
      next: () => {
        this.profile.isFollowing = !this.profile.isFollowing;
        this.profile.followersCount =
          (this.profile.followersCount ?? 0) + (this.profile.isFollowing ? 1 : -1);
        this.followLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.followLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onPhotoSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    this.isUploading = true;
    this.usersService.uploadPhoto(formData).subscribe({
      next: () => {
        this.isUploading = false;
        input.value = '';
        this.load();
      },
      error: () => {
        this.isUploading = false;
        input.value = '';
        this.cdr.detectChanges();
      },
    });
  }

  isSaved(post: any): boolean {
    return this.isOwn ? this.savedPosts.some((p) => p._id === post._id) : !!post.bookmarked;
  }

  toggleSave(post: any): void {
    this.postService.toggleBookmark(post._id).subscribe({
      next: () => {
        const nowSaved = !this.isSaved(post);
        post.bookmarked = nowSaved;

        if (this.isOwn) {
          this.savedPosts = nowSaved
            ? [...this.savedPosts, post]
            : this.savedPosts.filter((p) => p._id !== post._id);
        }
        this.cdr.detectChanges();
      },
    });
  }

  openCommentsPostId: string | null = null;

  isLiked(post: any): boolean {
    return !!post.likes?.includes(this.user._id);
  }

  toggleLike(post: any): void {
    this.postService.toggleLike(post._id).subscribe({
      next: () => {
        const liked = this.isLiked(post);

        const copies = new Set(
          [...this.posts, ...this.savedPosts].filter((p) => p._id === post._id),
        );

        copies.forEach((p: any) => {
          p.likes = liked
            ? (p.likes ?? []).filter((id: string) => id !== this.user._id)
            : [...(p.likes ?? []), this.user._id];
          p.likesCount = (p.likesCount ?? 0) + (liked ? -1 : 1);
        });

        this.cdr.detectChanges();
      },
    });
  }

  showComments(post: any): void {
    this.openCommentsPostId = post._id;
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.openCommentsPostId = null;
    this.cdr.detectChanges();
  }
}
