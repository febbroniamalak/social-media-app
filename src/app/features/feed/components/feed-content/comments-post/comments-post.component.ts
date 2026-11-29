import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentsService } from './comments.service';

@Component({
  selector: 'app-comments-post',
  imports: [FormsModule, DatePipe],
  templateUrl: './comments-post.component.html',
  styleUrl: './comments-post.component.css',
})
export class CommentsPostComponent implements OnInit {
  private readonly commentsService = inject(CommentsService);
  private readonly cdr = inject(ChangeDetectorRef);

  @Input() postId: string = '';

  user: any = JSON.parse(localStorage.getItem('socialUser') ?? 'null');
  userId: string = this.user?._id ?? '';

  commentsList: any[] = [];
  commentContent: string = '';
  selectedImage: File | null = null;
  imagePreviewUrl: string | null = null;

  ngOnInit(): void {
    this.getCommentPost();
  }

  getCommentPost(): void {
    this.commentsService.getPostComment(this.postId).subscribe({
      next: (res) => {
        this.commentsList = res.data.comments ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.selectedImage = input.files[0];
      this.imagePreviewUrl = URL.createObjectURL(this.selectedImage);
    }
  }

  removeImage(input: HTMLInputElement): void {
    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);
    this.selectedImage = null;
    this.imagePreviewUrl = null;
    input.value = '';
  }

  createComment(input: HTMLInputElement): void {
    if (!this.commentContent.trim() && !this.selectedImage) return;

    const formData = new FormData();
    if (this.commentContent.trim()) formData.append('content', this.commentContent.trim());
    if (this.selectedImage) formData.append('image', this.selectedImage);

    this.commentsService.createComment(this.postId, formData).subscribe({
      next: (res) => {
        this.commentsList.unshift(res.data.comment);
        this.commentContent = '';
        this.removeImage(input);
        this.cdr.detectChanges();
      },
    });
  }

  isLiked(comment: any): boolean {
    return !!comment.likes?.includes(this.userId);
  }

  toggleLike(comment: any): void {
    this.commentsService.toggleLikeComment(this.postId, comment._id).subscribe({
      next: () => {
        const likes: string[] = comment.likes ?? [];
        comment.likes = this.isLiked(comment)
          ? likes.filter((id) => id !== this.userId)
          : [...likes, this.userId];
        this.cdr.detectChanges();
      },
    });
  }

  startEdit(comment: any): void {
    comment.editing = true;
    comment.editText = comment.content;
  }

  cancelEdit(comment: any): void {
    comment.editing = false;
  }

  saveEdit(comment: any): void {
    if (!comment.editText?.trim()) return;

    const formData = new FormData();
    formData.append('content', comment.editText.trim());

    this.commentsService.updateComment(this.postId, comment._id, formData).subscribe({
      next: () => {
        comment.content = comment.editText.trim();
        comment.editing = false;
        this.cdr.detectChanges();
      },
    });
  }

  deleteComment(comment: any, parent?: any): void {
    if (!confirm('Delete this comment?')) return;

    this.commentsService.deleteComment(this.postId, comment._id).subscribe({
      next: () => {
        if (parent) {
          parent.replies = parent.replies.filter((r: any) => r._id !== comment._id);
          parent.repliesCount = Math.max(0, (parent.repliesCount ?? 1) - 1);
        } else {
          this.commentsList = this.commentsList.filter((c) => c._id !== comment._id);
        }
        this.cdr.detectChanges();
      },
    });
  }

  toggleReplies(comment: any): void {
    comment.showReplies = !comment.showReplies;
    if (comment.showReplies && !comment.replies) {
      this.loadReplies(comment);
    }
  }

  loadReplies(comment: any): void {
    comment.loadingReplies = true;

    this.commentsService.getReplies(this.postId, comment._id).subscribe({
      next: (res) => {
        comment.replies = res.data.replies ?? res.data.comments ?? [];
        comment.loadingReplies = false;
        this.cdr.detectChanges();
      },
      error: () => {
        comment.loadingReplies = false;
        this.cdr.detectChanges();
      },
    });
  }

  toggleReplyBox(comment: any): void {
    comment.replyOpen = !comment.replyOpen;
    comment.replyText = comment.replyText ?? '';
  }

  sendReply(comment: any): void {
    const text = comment.replyText?.trim();
    if (!text) return;

    const formData = new FormData();
    formData.append('content', text);

    this.commentsService.createReply(this.postId, comment._id, formData).subscribe({
      next: () => {
        comment.replyText = '';
        comment.replyOpen = false;
        comment.repliesCount = (comment.repliesCount ?? 0) + 1;
        comment.showReplies = true;
        this.loadReplies(comment);
      },
    });
  }
}
