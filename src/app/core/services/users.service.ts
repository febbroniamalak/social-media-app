import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly httpClient = inject(HttpClient);

  getMyProfile(): Observable<any> {
    return this.httpClient.get(environment.baseUrl + '/users/profile-data');
  }

  uploadPhoto(data: FormData): Observable<any> {
    return this.httpClient.put(environment.baseUrl + '/users/upload-photo', data);
  }

  getSuggestions(limit: number = 10): Observable<any> {
    return this.httpClient.get(environment.baseUrl + `/users/suggestions?limit=${limit}`);
  }

  followUser(userId: string): Observable<any> {
    return this.httpClient.put(environment.baseUrl + `/users/${userId}/follow`, {});
  }

  getUserPosts(userId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrl + `/users/${userId}/posts`);
  }

  getBookmarks(): Observable<any> {
    return this.httpClient.get(environment.baseUrl + '/users/bookmarks');
  }

  getUserProfile(userId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrl + `/users/${userId}/profile`);
  }
}
