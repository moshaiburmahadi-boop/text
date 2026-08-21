import { supabase, isSupabaseConfigured } from './supabase';
import { 
  Profile, 
  Post, 
  Comment, 
  Conversation, 
  Message, 
  NotificationItem, 
  TrendingTopic 
} from '../types';
import { 
  INITIAL_PROFILES, 
  INITIAL_POSTS, 
  INITIAL_COMMENTS, 
  INITIAL_CONVERSATIONS, 
  INITIAL_MESSAGES, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_TRENDING 
} from './mockData';

const STORAGE_KEYS = {
  PROFILES: 'onyx_profiles_v1',
  POSTS: 'onyx_posts_v1',
  COMMENTS: 'onyx_comments_v1',
  CONVERSATIONS: 'onyx_conversations_v1',
  MESSAGES: 'onyx_messages_v1',
  NOTIFICATIONS: 'onyx_notifications_v1',
  FOLLOWS: 'onyx_follows_v1',
  CURRENT_USER_ID: 'onyx_current_user_id',
};

// Event listener bus for local reactive updates
type Listener = () => void;
const listeners = new Set<Listener>();

function notifyChange() {
  listeners.forEach(fn => {
    try { fn(); } catch (e) { console.error('Listener error', e); }
  });
}

export function subscribeToDataChanges(callback: Listener): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

// Local Storage Helper
function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifyChange();
  } catch (e) {
    console.error('Storage error', e);
  }
}

// Ensure initial seed
export function seedInitialDataIfEmpty() {
  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(INITIAL_PROFILES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(INITIAL_POSTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(INITIAL_COMMENTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CONVERSATIONS)) {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(INITIAL_CONVERSATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(INITIAL_MESSAGES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.FOLLOWS)) {
    localStorage.setItem(STORAGE_KEYS.FOLLOWS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, INITIAL_PROFILES[0].id);
  }
}

// Initialize seed on module load
seedInitialDataIfEmpty();

export const dataService = {
  // ==========================================
  // PROFILES
  // ==========================================
  async getProfiles(): Promise<Profile[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.from('profiles').select('*');
        if (!error && data) {
          return data.map(p => ({
            id: p.id,
            username: p.username,
            displayName: p.display_name,
            bio: p.bio || '',
            avatarUrl: p.avatar_url,
            bannerUrl: p.banner_url,
            isVerified: p.is_verified,
            followingCount: p.following_count || 0,
            followersCount: p.followers_count || 0,
            postsCount: p.posts_count || 0,
            isOnline: p.is_online,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }));
        }
      } catch (err) {
        console.warn('Supabase getProfiles fallback to local', err);
      }
    }
    return getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  },

  async getProfileById(id: string): Promise<Profile | null> {
    const profiles = await this.getProfiles();
    return profiles.find(p => p.id === id) || null;
  },

  async getProfileByUsername(username: string): Promise<Profile | null> {
    const clean = username.replace('@', '').toLowerCase();
    const profiles = await this.getProfiles();
    return profiles.find(p => p.username.toLowerCase() === clean) || null;
  },

  async updateProfile(profileId: string, updates: Partial<Profile>): Promise<Profile> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            display_name: updates.displayName,
            username: updates.username,
            bio: updates.bio,
            avatar_url: updates.avatarUrl,
            banner_url: updates.bannerUrl,
            updated_at: new Date().toISOString(),
          })
          .eq('id', profileId)
          .select()
          .single();

        if (!error && data) {
          return {
            id: data.id,
            username: data.username,
            displayName: data.display_name,
            bio: data.bio || '',
            avatarUrl: data.avatar_url,
            bannerUrl: data.banner_url,
            isVerified: data.is_verified,
            followingCount: data.following_count || 0,
            followersCount: data.followers_count || 0,
            postsCount: data.posts_count || 0,
            isOnline: data.is_online,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch (err) {
        console.warn('Supabase updateProfile fallback', err);
      }
    }

    const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
    const index = profiles.findIndex(p => p.id === profileId);
    if (index !== -1) {
      const updated = { ...profiles[index], ...updates, updatedAt: new Date().toISOString() };
      profiles[index] = updated;
      setStored(STORAGE_KEYS.PROFILES, profiles);
      return updated;
    }
    throw new Error('Profile not found');
  },

  // ==========================================
  // POSTS
  // ==========================================
  async getPosts(): Promise<Post[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*, author:profiles(*)')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map(p => ({
            id: p.id,
            authorId: p.author_id,
            author: {
              id: p.author?.id || p.author_id,
              username: p.author?.username || 'user',
              displayName: p.author?.display_name || 'User',
              bio: p.author?.bio || '',
              avatarUrl: p.author?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
              bannerUrl: p.author?.banner_url || '',
              isVerified: p.author?.is_verified || false,
              followingCount: p.author?.following_count || 0,
              followersCount: p.author?.followers_count || 0,
              postsCount: p.author?.posts_count || 0,
              createdAt: p.author?.created_at || '',
              updatedAt: p.author?.updated_at || '',
            },
            content: p.content,
            mediaUrl: p.media_url,
            mediaAlt: p.media_alt,
            likesCount: p.likes_count || 0,
            repliesCount: p.replies_count || 0,
            repostsCount: p.reposts_count || 0,
            viewsCount: p.views_count || 0,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }));
        }
      } catch (err) {
        console.warn('Supabase getPosts fallback', err);
      }
    }
    return getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  },

  async createPost(author: Profile, content: string, mediaUrl?: string, mediaAlt?: string): Promise<Post> {
    if (!content.trim() && !mediaUrl) {
      throw new Error('Post content cannot be empty.');
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('posts')
          .insert({
            author_id: author.id,
            content: content.trim(),
            media_url: mediaUrl || null,
            media_alt: mediaAlt || null,
            likes_count: 0,
            replies_count: 0,
            reposts_count: 0,
          })
          .select('*, author:profiles(*)')
          .single();

        if (!error && data) {
          return {
            id: data.id,
            authorId: data.author_id,
            author: author,
            content: data.content,
            mediaUrl: data.media_url,
            mediaAlt: data.media_alt,
            likesCount: 0,
            repliesCount: 0,
            repostsCount: 0,
            viewsCount: 1,
            isLiked: false,
            isReposted: false,
            isBookmarked: false,
            createdAt: data.created_at,
          };
        }
      } catch (err) {
        console.warn('Supabase createPost fallback', err);
      }
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      authorId: author.id,
      author: author,
      content: content.trim(),
      mediaUrl: mediaUrl || undefined,
      mediaAlt: mediaAlt || undefined,
      likesCount: 0,
      repliesCount: 0,
      repostsCount: 0,
      viewsCount: 1,
      isLiked: false,
      isReposted: false,
      isBookmarked: false,
      createdAt: new Date().toISOString(),
    };

    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    setStored(STORAGE_KEYS.POSTS, [newPost, ...posts]);
    return newPost;
  },

  async toggleLikePost(postId: string, userId: string): Promise<{ isLiked: boolean; likesCount: number }> {
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) throw new Error('Post not found');

    const post = posts[postIndex];
    const willLike = !post.isLiked;
    const newLikesCount = Math.max(0, post.likesCount + (willLike ? 1 : -1));

    post.isLiked = willLike;
    post.likesCount = newLikesCount;
    posts[postIndex] = post;
    setStored(STORAGE_KEYS.POSTS, posts);

    // Optional notification when liking someone else's post
    if (willLike && post.authorId !== userId) {
      const user = await this.getProfileById(userId);
      if (user) {
        this.createNotification({
          userId: post.authorId,
          actorId: userId,
          actor: user,
          type: 'like',
          content: `${user.displayName} liked your post`,
          postId: post.id,
          postSnippet: post.content.slice(0, 80) + '...',
          isRead: false,
        });
      }
    }

    return { isLiked: willLike, likesCount: newLikesCount };
  },

  async toggleRepost(postId: string, userId: string): Promise<{ isReposted: boolean; repostsCount: number }> {
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) throw new Error('Post not found');

    const post = posts[postIndex];
    const willRepost = !post.isReposted;
    const newRepostsCount = Math.max(0, post.repostsCount + (willRepost ? 1 : -1));

    post.isReposted = willRepost;
    post.repostsCount = newRepostsCount;
    posts[postIndex] = post;
    setStored(STORAGE_KEYS.POSTS, posts);

    if (willRepost && post.authorId !== userId) {
      const user = await this.getProfileById(userId);
      if (user) {
        this.createNotification({
          userId: post.authorId,
          actorId: userId,
          actor: user,
          type: 'repost',
          content: `${user.displayName} reposted your post`,
          postId: post.id,
          postSnippet: post.content.slice(0, 80) + '...',
          isRead: false,
        });
      }
    }

    return { isReposted: willRepost, repostsCount: newRepostsCount };
  },

  async toggleBookmark(postId: string): Promise<boolean> {
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return false;

    posts[postIndex].isBookmarked = !posts[postIndex].isBookmarked;
    setStored(STORAGE_KEYS.POSTS, posts);
    return posts[postIndex].isBookmarked || false;
  },

  async deletePost(postId: string, userId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('posts').delete().eq('id', postId).eq('author_id', userId);
      } catch (err) {
        console.warn('Supabase delete post fallback', err);
      }
    }
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const filtered = posts.filter(p => !(p.id === postId && p.authorId === userId));
    setStored(STORAGE_KEYS.POSTS, filtered);
  },

  // ==========================================
  // COMMENTS / REPLIES
  // ==========================================
  async getComments(postId: string): Promise<Comment[]> {
    const comments = getStored<Comment[]>(STORAGE_KEYS.COMMENTS, INITIAL_COMMENTS);
    return comments.filter(c => c.postId === postId);
  },

  async addComment(postId: string, author: Profile, content: string): Promise<Comment> {
    if (!content.trim()) throw new Error('Reply cannot be empty.');

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      postId,
      authorId: author.id,
      author,
      content: content.trim(),
      likesCount: 0,
      isLiked: false,
      createdAt: new Date().toISOString(),
    };

    const comments = getStored<Comment[]>(STORAGE_KEYS.COMMENTS, INITIAL_COMMENTS);
    setStored(STORAGE_KEYS.COMMENTS, [...comments, newComment]);

    // Update post reply counter
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
      posts[postIndex].repliesCount = (posts[postIndex].repliesCount || 0) + 1;
      setStored(STORAGE_KEYS.POSTS, posts);

      // Notification to post author
      if (posts[postIndex].authorId !== author.id) {
        this.createNotification({
          userId: posts[postIndex].authorId,
          actorId: author.id,
          actor: author,
          type: 'reply',
          content: `${author.displayName} replied: "${content.slice(0, 60)}"`,
          postId: postId,
          postSnippet: posts[postIndex].content.slice(0, 80) + '...',
          isRead: false,
        });
      }
    }

    return newComment;
  },

  // ==========================================
  // FOLLOW SYSTEM
  // ==========================================
  async toggleFollow(currentUserId: string, targetUserId: string): Promise<boolean> {
    if (currentUserId === targetUserId) return false;

    const follows = getStored<string[]>(STORAGE_KEYS.FOLLOWS, []);
    const key = `${currentUserId}_follows_${targetUserId}`;
    const isFollowing = follows.includes(key);

    const updatedFollows = isFollowing 
      ? follows.filter(k => k !== key)
      : [...follows, key];

    setStored(STORAGE_KEYS.FOLLOWS, updatedFollows);

    // Update profile counts
    const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
    const meIndex = profiles.findIndex(p => p.id === currentUserId);
    const targetIndex = profiles.findIndex(p => p.id === targetUserId);

    if (meIndex !== -1) {
      profiles[meIndex].followingCount = Math.max(0, profiles[meIndex].followingCount + (isFollowing ? -1 : 1));
    }
    if (targetIndex !== -1) {
      profiles[targetIndex].followersCount = Math.max(0, profiles[targetIndex].followersCount + (isFollowing ? -1 : 1));
    }
    setStored(STORAGE_KEYS.PROFILES, profiles);

    // Notification on follow
    if (!isFollowing) {
      const me = profiles[meIndex];
      if (me) {
        this.createNotification({
          userId: targetUserId,
          actorId: currentUserId,
          actor: me,
          type: 'follow',
          content: `${me.displayName} followed you`,
          isRead: false,
        });
      }
    }

    return !isFollowing;
  },

  async isFollowing(currentUserId: string, targetUserId: string): Promise<boolean> {
    const follows = getStored<string[]>(STORAGE_KEYS.FOLLOWS, []);
    return follows.includes(`${currentUserId}_follows_${targetUserId}`);
  },

  // ==========================================
  // MESSAGES & CONVERSATIONS
  // ==========================================
  async getConversations(userId: string): Promise<Conversation[]> {
    const convs = getStored<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, INITIAL_CONVERSATIONS);
    return convs.filter(c => c.participantIds.includes(userId));
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const allMessages = getStored<Record<string, Message[]>>(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES);
    return allMessages[conversationId] || [];
  },

  async sendMessage(conversationId: string, sender: Profile, content: string, mediaUrl?: string): Promise<Message> {
    if (!content.trim() && !mediaUrl) throw new Error('Message cannot be empty.');

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: sender.id,
      sender,
      content: content.trim(),
      mediaUrl: mediaUrl || undefined,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    const allMessages = getStored<Record<string, Message[]>>(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES);
    const convMessages = allMessages[conversationId] || [];
    allMessages[conversationId] = [...convMessages, newMessage];
    setStored(STORAGE_KEYS.MESSAGES, allMessages);

    // Update conversation metadata
    const convs = getStored<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, INITIAL_CONVERSATIONS);
    const convIndex = convs.findIndex(c => c.id === conversationId);
    if (convIndex !== -1) {
      convs[convIndex].lastMessage = content.trim();
      convs[convIndex].lastMessageTime = newMessage.createdAt;
      convs[convIndex].lastMessageSenderId = sender.id;
      convs[convIndex].updatedAt = newMessage.createdAt;
      setStored(STORAGE_KEYS.CONVERSATIONS, convs);
    }

    return newMessage;
  },

  // ==========================================
  // NOTIFICATIONS
  // ==========================================
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    const notifs = getStored<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    return notifs.filter(n => n.userId === userId);
  },

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const notifs = getStored<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const index = notifs.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      notifs[index].isRead = true;
      setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  },

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    const notifs = getStored<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const updated = notifs.map(n => n.userId === userId ? { ...n, isRead: true } : n);
    setStored(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  createNotification(notif: Omit<NotificationItem, 'id' | 'createdAt'>): void {
    const newNotif: NotificationItem = {
      ...notif,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const notifs = getStored<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    setStored(STORAGE_KEYS.NOTIFICATIONS, [newNotif, ...notifs]);
  },

  // ==========================================
  // TRENDING & SEARCH
  // ==========================================
  getTrending(): TrendingTopic[] {
    return INITIAL_TRENDING;
  },

  async search(query: string): Promise<{ users: Profile[]; posts: Post[] }> {
    const q = query.toLowerCase().trim();
    if (!q) return { users: [], posts: [] };

    const profiles = await this.getProfiles();
    const posts = await this.getPosts();

    const matchedUsers = profiles.filter(
      p => p.username.toLowerCase().includes(q) || p.displayName.toLowerCase().includes(q) || p.bio.toLowerCase().includes(q)
    );

    const matchedPosts = posts.filter(
      p => p.content.toLowerCase().includes(q) || p.author.displayName.toLowerCase().includes(q) || p.author.username.toLowerCase().includes(q)
    );

    return { users: matchedUsers, posts: matchedPosts };
  },

  // Helper to reset to default Stitch seed
  resetLocalDatabase(): void {
    localStorage.clear();
    seedInitialDataIfEmpty();
    notifyChange();
  }
};
