import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Icomment } from '../../../../../../core/models/Comment/icomment.interface';
import { CommentService } from '../../../../../../core/services/comment/comment.service';

@Component({
  selector: 'app-comment',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './comment.component.html',
  styleUrl: './comment.component.css',
})
export class CommentComponent implements OnInit {
  private _CommentService = inject(CommentService);

  postId = input.required<string>();
  commentsCount = input<number>(0);
  commentAdded = output<void>();

  comments = signal<Icomment[]>([]);
  isLoading = signal<boolean>(true);
  isLoadingMore = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  sortBy = signal<'relevant' | 'newest'>('relevant');
  page = signal<number>(1);
  hasMore = signal<boolean>(false);

  commentContent = new FormControl('', { nonNullable: true });
  selectedImage = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  replyTo = signal<Icomment | null>(null);
  repliesMap = signal<Record<string, Icomment[] | undefined>>({});
  openRepliesMap = signal<Record<string, boolean>>({});

  sortedComments = computed(() => {
    const list = [...this.comments()];
    if (this.sortBy() === 'newest') {
      return list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list.sort(
      (a, b) => (b.likes?.length ?? 0) - (a.likes?.length ?? 0)
    );
  });

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(append = false): void {
    if (!this.postId()) return;

    if (append) {
      this.isLoadingMore.set(true);
    } else {
      this.isLoading.set(true);
    }

    const limit = 5;
    this._CommentService
      .getPostComments(this.postId(), this.page(), limit)
      .subscribe({
        next: (res) => {
          const fetched = (res?.data?.comments ?? []).map((c) => ({
            ...c,
            likes: c.likes ?? [],
          }));
          if (append) {
            this.comments.update((prev) => [...prev, ...fetched]);
          } else {
            this.comments.set(fetched);
          }

          const totalLoaded = this.comments().length;
          this.hasMore.set(
            fetched.length === limit &&
              (this.commentsCount() === 0 || totalLoaded < this.commentsCount())
          );
          this.isLoading.set(false);
          this.isLoadingMore.set(false);
        },
        error: (err) => {
          console.error('Failed to load comments:', err);
          this.isLoading.set(false);
          this.isLoadingMore.set(false);
        },
      });
  }

  loadMoreComments(): void {
    this.page.update((p) => p + 1);
    this.loadComments(true);
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.sortBy.set(value === 'newest' ? 'newest' : 'relevant');
  }

  onImageSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;

    this.selectedImage.set(file);
    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  clearImage(): void {
    this.selectedImage.set(null);
    this.imagePreview.set(null);
  }

  setReply(comment: Icomment): void {
    this.replyTo.set(comment);
    const mention = `@${comment.commentCreator.username} `;
    if (!this.commentContent.value.startsWith(mention)) {
      this.commentContent.setValue(mention + this.commentContent.value);
    }
  }

  cancelReply(): void {
    this.replyTo.set(null);
  }

  submitComment(event: Event): void {
    event.preventDefault();
    const text = this.commentContent.value.trim();
    const imageFile = this.selectedImage();
    if (!text && !imageFile) return;

    const formData = new FormData();
    if (text) {
      formData.append('content', text);
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const parent = this.replyTo();
    this.isSubmitting.set(true);

    const request$ = parent?._id
      ? this._CommentService.createReply(this.postId(), parent._id, formData)
      : this._CommentService.createComment(this.postId(), formData);

    request$.subscribe({
      next: (res) => {
        const created: Icomment | undefined =
          res?.data?.comment ?? res?.data?.reply ?? res?.comment ?? res?.reply;

        if (created?._id && !parent) {
          const normalized: Icomment = {
            ...created,
            likes: created.likes ?? [],
          };
          this.comments.update((prev) => [normalized, ...prev]);
        } else if (created?._id && parent?._id) {
          const normalized: Icomment = {
            ...created,
            likes: created.likes ?? [],
          };
          this.repliesMap.update((map) => ({
            ...map,
            [parent._id]: [...(map[parent._id] ?? []), normalized],
          }));
          this.openRepliesMap.update((map) => ({
            ...map,
            [parent._id]: true,
          }));
        } else {
          this.page.set(1);
          this.loadComments(false);
        }

        this.commentContent.setValue('');
        this.clearImage();
        this.replyTo.set(null);
        this.isSubmitting.set(false);
        this.commentAdded.emit();
      },
      error: (err) => {
        console.error('Failed to add comment:', err);
        this.isSubmitting.set(false);
      },
    });
  }

  toggleReplies(commentId: string): void {
    const isOpen = !!this.openRepliesMap()[commentId];
    if (isOpen) {
      this.openRepliesMap.update((map) => ({ ...map, [commentId]: false }));
      return;
    }

    this.openRepliesMap.update((map) => ({ ...map, [commentId]: true }));
    if (!this.repliesMap()[commentId]) {
      this._CommentService
        .getCommentReplies(this.postId(), commentId)
        .subscribe({
          next: (res) => {
            const list: Icomment[] =
              res?.data?.replies ?? res?.data?.comments ?? [];
            this.repliesMap.update((map) => ({
              ...map,
              [commentId]: list,
            }));
          },
          error: (err) => {
            console.error('Failed to load replies:', err);
          },
        });
    }
  }

  toggleLike(comment: Icomment): void {
    this._CommentService.likeComment(this.postId(), comment._id).subscribe({
      next: (res) => {
        const updatedLikes: string[] | undefined =
          res?.data?.comment?.likes ?? res?.data?.likes;

        this.comments.update((list) =>
          list.map((item) => {
            if (item._id !== comment._id) return item;
            if (Array.isArray(updatedLikes)) {
              return { ...item, likes: updatedLikes };
            }
            const nextLikes = item.likes?.length ? [] : ['liked'];
            return { ...item, likes: nextLikes };
          })
        );
      },
      error: (err) => {
        console.error('Failed to like comment:', err);
      },
    });
  }
}
