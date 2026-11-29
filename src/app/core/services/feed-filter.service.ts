import { Injectable, signal } from '@angular/core';

export type FeedFilter = 'feed' | 'mine' | 'community' | 'saved';

@Injectable({ providedIn: 'root' })
export class FeedFilterService {
  filter = signal<FeedFilter>('feed');
}
