import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommentsPostComponent } from './comments-post.component';

describe('CommentsPostComponent', () => {
  let component: CommentsPostComponent;
  let fixture: ComponentFixture<CommentsPostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentsPostComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommentsPostComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
