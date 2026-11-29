import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CommentsService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl;

  getPostComment(postId: string): Observable<any> {
    return this.httpClient.get(`${this.baseUrl}/posts/${postId}/comments?page=1&limit=10`);
  }

  createComment(postId: string, data: FormData): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/posts/${postId}/comments`, data);
  }

  updateComment(postId: string, commentId: string, data: FormData): Observable<any> {
    return this.httpClient.put(`${this.baseUrl}/posts/${postId}/comments/${commentId}`, data);
  }

  deleteComment(postId: string, commentId: string): Observable<any> {
    return this.httpClient.delete(`${this.baseUrl}/posts/${postId}/comments/${commentId}`);
  }

  toggleLikeComment(postId: string, commentId: string): Observable<any> {
    return this.httpClient.put(`${this.baseUrl}/posts/${postId}/comments/${commentId}/like`, {});
  }

  getReplies(postId: string, commentId: string): Observable<any> {
    return this.httpClient.get(
      `${this.baseUrl}/posts/${postId}/comments/${commentId}/replies?page=1&limit=10`,
    );
  }

  createReply(postId: string, commentId: string, data: FormData): Observable<any> {
    return this.httpClient.post(
      `${this.baseUrl}/posts/${postId}/comments/${commentId}/replies`,
      data,
    );
  }
}
