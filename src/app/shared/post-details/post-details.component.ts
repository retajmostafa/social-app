import { DatePipe, Location } from '@angular/common';
import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PostsService } from '../../core/services/post/posts.service';
import { CommentComponent } from '../../features/components/post/post/comments/comment/comment.component';
import { IPost } from '../../posts/ipost.interface';

@Component({
  selector: 'app-post-details',
  imports: [DatePipe, CommentComponent],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.css',
})
export class PostDetailsComponent implements OnInit {
  private _ActivatedRoute = inject(ActivatedRoute);
  private _PostsService = inject(PostsService);
  private _Location = inject(Location);

  postId: WritableSignal<string> = signal('');
  postData = signal<IPost | null>(null);
  showComments = signal<boolean>(false);
  extraCommentsCount = signal<number>(0);

  ngOnInit(): void {
    this._ActivatedRoute.paramMap.subscribe((param) => {
      const id = param.get('id') ?? '';
      this.postId.set(id);
      if (id) {
        this.getPostDetails();
      }
    });
  }

  getPostDetails(): void {
    this._PostsService.getSinglePOst(this.postId()).subscribe({
      next: (res) => {
        const post = res?.data?.post ?? res?.post ?? (res?.data?._id ? res.data : res);
        this.postData.set(post);
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  goBack(): void {
    this._Location.back();
  }

  toggleComments(): void {
    this.showComments.update((prev) => !prev);
  }

  onCommentAdded(): void {
    this.extraCommentsCount.update((c) => c + 1);
  }
}
