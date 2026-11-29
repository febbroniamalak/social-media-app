export interface Post {
  _id: string;
  name: string;
  username: string;
  photo: string;
}

export interface CommentCreator {
  _id: string;
  name: string;
  username: string;
  photo: string;
}

export interface TopComment {
  _id: string;
  content: string;
  commentCreator: CommentCreator;
  post: string;
  parentComment: string | null;
  likes: string[];
  createdAt: string;
}

export interface PostUser {
  _id: string;
  name: string;
  username: string;
  photo: string;
}

export interface Post {
  _id: string;
  id: string;
  body: string;
  image?: string;
  privacy: 'public' | 'following' | 'only_me';
  user: PostUser;
  sharedPost: Post | null;
  likes: string[];
  createdAt: string;
  commentsCount: number;
  topComment: TopComment | null;
  sharesCount?: number;
  likesCount: number;
  isShare: boolean;
  bookmarked: boolean;
}
