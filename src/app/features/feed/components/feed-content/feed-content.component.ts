import { Component, inject, OnInit, ChangeDetectorRef, effect, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Post } from '../../../../core/models/post.interface';
import { PostService } from '../../../../core/services/post.service';
import { UsersService } from '../../../../core/services/users.service';
import { FeedFilter, FeedFilterService } from '../../../../core/services/feed-filter.service';
import { CommentsPostComponent } from './comments-post/comments-post.component';

@Component({
  selector: 'app-feed-content',
  imports: [ReactiveFormsModule, FormsModule, CommentsPostComponent, RouterLink, DatePipe],
  templateUrl: './feed-content.component.html',
  styleUrl: './feed-content.component.css',
})
export class FeedContentComponent implements OnInit {
  private readonly postService = inject(PostService);
  private readonly usersService = inject(UsersService);
  private readonly filterService = inject(FeedFilterService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastr = inject(ToastrService);

  content: FormControl = new FormControl('');
  privacy: FormControl = new FormControl('public');

  postsList: Post[] = [];
  userId: string = '';
  user: any = null;
  saveFile!: File;
  imgUrl: string | ArrayBuffer | null | undefined;

  openCommentsPostId: string | null = null;

  sharePostId: string | null = null;
  shareText = '';
  sharing = false;

  constructor() {
    effect(() => {
      const filter = this.filterService.filter();
      untracked(() => this.loadPosts(filter));
    });
  }

  ngOnInit(): void {
    const storedUser = localStorage.getItem('socialUser');
    this.user = storedUser ? JSON.parse(storedUser) : null;
    this.userId = this.user?._id ?? '';
  }

  loadPosts(filter: FeedFilter): void {
    const request =
      filter === 'mine'
        ? this.usersService.getUserPosts(this.userId || this.getStoredUserId())
        : filter === 'saved'
          ? this.usersService.getBookmarks()
          : this.postService.getAllPosts();

    request.subscribe({
      next: (res: any) => {
        this.postsList =
          filter === 'saved'
            ? (res.data.bookmarks ?? res.data.posts ?? [])
            : (res.data.posts ?? []);
        this.cdr.detectChanges();
      },
    });
  }

  getAllPostsData(): void {
    this.loadPosts(this.filterService.filter());
  }

  private getStoredUserId(): string {
    const stored = localStorage.getItem('socialUser');
    return stored ? (JSON.parse(stored)._id ?? '') : '';
  }

  showComments(post: any): void {
    this.openCommentsPostId = post._id;
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.openCommentsPostId = null;
    this.cdr.detectChanges();
  }

  changeImg(e: Event): void {
    const input = e.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.saveFile = input.files[0];

      const fileReader = new FileReader();
      fileReader.readAsDataURL(this.saveFile);
      fileReader.onload = (e: ProgressEvent<FileReader>) => {
        this.imgUrl = e.target?.result;
        this.cdr.detectChanges();
      };
    }
  }

  removeImage(): void {
    this.imgUrl = null;
    this.saveFile = undefined as any;
  }

  submitForm(e: Event, form: HTMLFormElement): void {
    e.preventDefault();

    if (!this.content.value?.trim() && !this.saveFile) return;

    const formData = new FormData();

    if (this.content.value) {
      formData.append('body', this.content.value);
    }

    if (this.privacy.value) {
      formData.append('privacy', this.privacy.value);
    }

    if (this.saveFile) {
      formData.append('image', this.saveFile);
    }

    this.postService.createPosts(formData).subscribe({
      next: (res) => {
        if (res.success) {
          form.reset();
          this.content.setValue('');
          this.privacy.setValue('public');
          this.removeImage();
          this.getAllPostsData();
        }
      },
    });
  }

  deletePostItem(postId: string): void {
    this.postService.deletePost(postId).subscribe({
      next: (res) => {
        if (res.success) {
          this.getAllPostsData();
        }
      },
    });
  }

  isLiked(post: Post): boolean {
    return !!post.likes?.includes(this.userId);
  }

  toggleLike(post: Post): void {
    this.postService.toggleLike(post._id).subscribe({
      next: () => {
        const liked = this.isLiked(post);
        post.likes = liked
          ? post.likes.filter((id) => id !== this.userId)
          : [...(post.likes ?? []), this.userId];
        post.likesCount += liked ? -1 : 1;
        this.cdr.detectChanges();
      },
    });
  }

  toggleBookmark(post: Post): void {
    this.postService.toggleBookmark(post._id).subscribe({
      next: () => {
        post.bookmarked = !post.bookmarked;
        this.cdr.detectChanges();
      },
    });
  }

  openShare(post: any): void {
    this.sharePostId = post._id;
    this.shareText = '';
    this.cdr.detectChanges();
  }

  closeShare(): void {
    this.sharePostId = null;
    this.shareText = '';
    this.cdr.detectChanges();
  }

  confirmShare(): void {
    if (!this.sharePostId || this.sharing) return;
    this.sharing = true;

    this.postService.sharePost(this.sharePostId, this.shareText.trim()).subscribe({
      next: () => {
        this.toastr.success('Post shared successfully', 'social');
        this.sharing = false;
        this.closeShare();
        this.getAllPostsData();
      },
      error: () => {
        this.sharing = false;
        this.cdr.detectChanges();
      },
    });
  }
}
