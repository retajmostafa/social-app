import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ICommentsResponse } from '../../models/Comment/icomment.interface';

@Injectable({
  providedIn: 'root',
})
export class CommentService {
  private _HttpClient = inject(HttpClient);

  private getHeaders() {
    return {
      headers: {
        token: localStorage.getItem('token') ?? '',
      },
    };
  }

  getPostComments(
    postId: string,
    page = 1,
    limit = 10
  ): Observable<ICommentsResponse> {
    return this._HttpClient.get<ICommentsResponse>(
      `${environment.baseURL}/posts/${postId}/comments?page=${page}&limit=${limit}`,
      this.getHeaders()
    );
  }

  createComment(postId: string, data: FormData): Observable<any> {
    return this._HttpClient.post(
      `${environment.baseURL}/posts/${postId}/comments`,
      data,
      this.getHeaders()
    );
  }

  getCommentReplies(
    postId: string,
    commentId: string,
    page = 1,
    limit = 10
  ): Observable<any> {
    return this._HttpClient.get(
      `${environment.baseURL}/posts/${postId}/comments/${commentId}/replies?page=${page}&limit=${limit}`,
      this.getHeaders()
    );
  }

  createReply(
    postId: string,
    commentId: string,
    data: FormData
  ): Observable<any> {
    return this._HttpClient.post(
      `${environment.baseURL}/posts/${postId}/comments/${commentId}/replies`,
      data,
      this.getHeaders()
    );
  }

  updateComment(
    postId: string,
    commentId: string,
    data: FormData
  ): Observable<any> {
    return this._HttpClient.put(
      `${environment.baseURL}/posts/${postId}/comments/${commentId}`,
      data,
      this.getHeaders()
    );
  }

  deleteComment(postId: string, commentId: string): Observable<any> {
    return this._HttpClient.delete(
      `${environment.baseURL}/posts/${postId}/comments/${commentId}`,
      this.getHeaders()
    );
  }

  likeComment(postId: string, commentId: string): Observable<any> {
    return this._HttpClient.put(
      `${environment.baseURL}/posts/${postId}/comments/${commentId}/like`,
      {},
      this.getHeaders()
    );
  }
}
