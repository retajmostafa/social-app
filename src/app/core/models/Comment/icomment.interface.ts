export interface ICommentCreator {
  _id: string;
  name: string;
  username: string;
  photo: string;
}

export interface Icomment {
  _id: string;
  content: string;
  image?: string;
  commentCreator: ICommentCreator;
  post: string;
  parentComment: string | null;
  likes: string[];
  repliesCount?: number;
  createdAt: string;
}

export interface ICommentsResponse {
  success?: boolean;
  message: string;
  data: {
    comments: Icomment[];
  };
}
