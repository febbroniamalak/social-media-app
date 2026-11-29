import { Component, inject } from '@angular/core';
import { FeedFilterService } from '../../../../core/services/feed-filter.service';

@Component({
  selector: 'app-left-side',
  imports: [],
  templateUrl: './left-side.component.html',
  styleUrl: './left-side.component.css',
})
export class LeftSideComponent {
  readonly filterService = inject(FeedFilterService);
}
