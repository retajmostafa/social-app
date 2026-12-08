import { PostComponent } from './../../components/post/post/post.component';
import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { LeftSideComponent } from '../../components/left-side/left-side/left-side.component';
import { CreatePostComponent } from '../../../create-post/create-post.component';
import { RightSideComponent } from '../../components/right-side/right-side/right-side.component';
import { IPost } from '../../../posts/ipost.interface';
import { PostsService } from '../../../core/services/post/posts.service';
import { CommentComponent } from '../../components/post/post/comments/comment/comment.component';

@Component({
  selector: 'app-feed',
  imports: [ LeftSideComponent, PostComponent, CreatePostComponent, RightSideComponent, CommentComponent],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css',
})
export class FeedComponent implements OnInit {
  private _PostsService = inject(PostsService);

  posts = signal<IPost[]>([]);

  ngOnInit(): void {
    this._PostsService.GetAllPosts().subscribe({
      next: (res) => {
        this.posts.set(res.data.posts);
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
}
