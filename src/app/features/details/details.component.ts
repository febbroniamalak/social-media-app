import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { CommentsPostComponent } from '../feed/components/feed-content/comments-post/comments-post.component';

@Component({
  selector: 'app-details',
  imports: [DatePipe, RouterLink, CommentsPostComponent],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css',
})
export class DetailsComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly postsService = inject(PostService);
  private readonly cdr = inject(ChangeDetectorRef);

  postId: string = '';
  postDetails: any = null;

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe((param) => {
      this.postId = param.get('id') ?? '';
      this.postDetails = null;
      this.getPostDetails();
    });
  }

  getPostDetails(): void {
    this.postsService.getSinglePost(this.postId).subscribe({
      next: (res: any) => {
        this.postDetails = res.data.post;
        this.cdr.detectChanges();
      },
    });
  }
}
