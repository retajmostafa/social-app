import { ProfileService } from './../../../core/services/profile/profile.service';
import { Component, inject, OnInit, signal } from '@angular/core';
import { PostsService } from '../../../core/services/post/posts.service';
import { IPost } from '../../../posts/ipost.interface';
import { PostComponent } from '../../components/post/post/post.component';
import { CreatePostComponent } from '../../../create-post/create-post.component';

@Component({
  selector: 'app-profile',
  imports: [PostComponent , CreatePostComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private _PostsService = inject(PostsService);
  private _ProfileService =inject(ProfileService)
  profile=this._ProfileService.profile;

  myPosts = signal<IPost[]>([]);

  ngOnInit(): void {
  this._ProfileService.GetMyProfile().subscribe({
    next: (res) => {
      this.profile.set(res.data.user);

      this.loadMyPosts(res.data.user._id);
    },
  });
}

loadMyPosts(userId: string): void {
  this._PostsService.getUserPost(userId).subscribe({
    next: (res) => {
      this.myPosts.set(res.data.posts);
            console.log('My Posts:', this.myPosts());

    },
    error: (err) => {
      console.error('Posts request failed:', err);
    },
  });
}
} 