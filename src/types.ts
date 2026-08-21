export interface Profile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  isVerified?: boolean;
  followingCount: number;
  followersCount: number;
  postsCount: number;
  isOnline?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  author: Profile;
  content: string;
  mediaUrl?: string;
  mediaAlt?: string;
  likesCount: number;
  repliesCount: number;
  repostsCount: number;
  viewsCount?: number;
  isLiked?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author: Profile;
  content: string;
  likesCount: number;
  isLiked?: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participants: Profile[];
  lastMessage?: string;
  lastMessageTime?: string;
  lastMessageSenderId?: string;
  unreadCount?: number;
  isGroup?: boolean;
  groupName?: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: Profile;
  content: string;
  mediaUrl?: string;
  isRead?: boolean;
  createdAt: string;
}

export type NotificationType = 'like' | 'reply' | 'follow' | 'repost' | 'mention' | 'system';

export interface NotificationItem {
  id: string;
  userId: string;
  actorId?: string;
  actor?: Profile;
  actors?: Profile[];
  type: NotificationType;
  content?: string;
  postId?: string;
  postSnippet?: string;
  mediaSnippetUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface TrendingTopic {
  id: string;
  category: string;
  topic: string;
  postsCount: string;
  isLive?: boolean;
}

export type AppRoute = 'feed' | 'messages' | 'create' | 'notifications' | 'profile' | 'search';
