import { TestBed } from '@angular/core/testing';

import { FeedFilterService } from './feed-filter.service';

describe('FeedFilterService', () => {
  let service: FeedFilterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FeedFilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
