export interface Notifications {
  _id: string;
  name: string;
  photo: string;
}

export interface ICommentCreator {
  _id: string;
  name: string;
  username: string;
  photo: string;
}

export interface ITopComment {
  _id: string;
  content: string;
  commentCreator: ICommentCreator;
  post: string;
  parentComment: string | null;
  likes: string[];
  createdAt: string;
}

export interface INotificationPost {
  _id: string;
  body: string;
  user: string;
  commentsCount: number;
  topComment: ITopComment;
  sharesCount: number;
  likesCount: number;
  isShare: boolean;
  id: string;
}

export interface INotificationFollowUser {
  _id: string;
  name: string;
  username: string;
  photo: string;
  followersCount: number;
  followingCount: number;
  bookmarksCount: number;
  id: string;
}

export interface INotification {
  _id: string;
  recipient: Notifications;
  actor: Notifications;
  type: string;
  entityType: string;
  entityId: string;
  isRead: boolean;
  createdAt: string;
  entity: INotificationPost | INotificationFollowUser;
}

export interface INotificationsResponse {
  success: boolean;
  message: string;
  data: {
    notifications: INotification[];
  };
}

export interface IUnreadCountResponse {
  success: boolean;
  message: string;
  data: {
    unreadCount: number;
  };
}

