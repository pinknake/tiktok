
export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  likesReceived: number;
  isFollowing?: boolean;
  walletBalance: number;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  text: string;
  likes: number;
  createdAt: number;
  replies?: Comment[];
}

export interface Video {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  hashtags: string[];
  likes: number;
  sharesCount: number;
  commentsCount: number;
  views: number;
  musicName: string;
  isLiked: boolean;
  isSaved: boolean;
  createdAt: number;
  score?: number; // Internal ranking score
}

export interface WalletTransaction {
  id: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  description: string;
  timestamp: number;
}
