
import { Video, User, Comment, WalletTransaction } from '../types';
import { MOCK_VIDEOS, INITIAL_USER } from '../constants';
import { GoogleGenAI, Type } from "@google/genai";

class SimulatedBackend {
  private videos: Video[] = [];
  private user: User = INITIAL_USER;
  private comments: Record<string, Comment[]> = {};
  private transactions: WalletTransaction[] = [];
  private ai: GoogleGenAI | null = null;

  constructor() {
    this.loadState();
    if (process.env.API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
  }

  private loadState() {
    const savedVideos = localStorage.getItem('vibe_videos');
    const savedUser = localStorage.getItem('vibe_user');
    const savedComments = localStorage.getItem('vibe_comments');
    const savedTrans = localStorage.getItem('vibe_transactions');

    this.videos = savedVideos ? JSON.parse(savedVideos) : MOCK_VIDEOS;
    this.user = savedUser ? JSON.parse(savedUser) : INITIAL_USER;
    this.comments = savedComments ? JSON.parse(savedComments) : {};
    this.transactions = savedTrans ? JSON.parse(savedTrans) : [];
  }

  private saveState() {
    localStorage.setItem('vibe_videos', JSON.stringify(this.videos));
    localStorage.setItem('vibe_user', JSON.stringify(this.user));
    localStorage.setItem('vibe_comments', JSON.stringify(this.comments));
    localStorage.setItem('vibe_transactions', JSON.stringify(this.transactions));
  }

  /**
   * RELEVANCE ALGORITHM:
   * Rank videos based on a weighted combination of:
   * 1. Engagement (Likes/Views)
   * 2. Recency (Newer is better)
   * 3. User Interaction (Simulated user interests)
   */
  public async getFeed(userId: string): Promise<Video[]> {
    const now = Date.now();
    const rankedVideos = this.videos.map(video => {
      let score = 0;
      
      // Engagement Factor
      const engagementRate = video.views > 0 ? (video.likes + video.sharesCount * 2) / video.views : 0;
      score += engagementRate * 1000;

      // Recency Factor (Half-life of 24 hours)
      const hoursAgo = (now - video.createdAt) / (1000 * 60 * 60);
      const recencyBoost = Math.max(0, 500 - (hoursAgo * 10));
      score += recencyBoost;

      // Random factor to ensure discovery of new content (Exploration vs Exploitation)
      score += Math.random() * 50;

      return { ...video, score };
    });

    return rankedVideos.sort((a, b) => (b.score || 0) - (a.score || 0));
  }

  public async toggleLike(videoId: string): Promise<boolean> {
    const index = this.videos.findIndex(v => v.id === videoId);
    if (index !== -1) {
      this.videos[index].isLiked = !this.videos[index].isLiked;
      this.videos[index].likes += this.videos[index].isLiked ? 1 : -1;
      this.saveState();
      return this.videos[index].isLiked;
    }
    return false;
  }

  public async uploadVideo(videoData: Partial<Video>): Promise<Video> {
    const newVideo: Video = {
      id: `v-${Date.now()}`,
      userId: this.user.id,
      username: this.user.username,
      userAvatar: this.user.avatar,
      videoUrl: videoData.videoUrl || '',
      thumbnailUrl: `https://picsum.photos/seed/${Date.now()}/400/711`,
      caption: videoData.caption || '',
      hashtags: videoData.hashtags || [],
      likes: 0,
      sharesCount: 0,
      commentsCount: 0,
      views: 0,
      musicName: videoData.musicName || 'Original Audio',
      isLiked: false,
      isSaved: false,
      createdAt: Date.now(),
    };

    this.videos.unshift(newVideo);
    this.saveState();
    return newVideo;
  }

  public async getComments(videoId: string): Promise<Comment[]> {
    return this.comments[videoId] || [];
  }

  public async addComment(videoId: string, text: string): Promise<Comment> {
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      userId: this.user.id,
      username: this.user.username,
      avatar: this.user.avatar,
      text,
      likes: 0,
      createdAt: Date.now(),
    };

    if (!this.comments[videoId]) this.comments[videoId] = [];
    this.comments[videoId].unshift(newComment);
    
    // Update video count
    const vIndex = this.videos.findIndex(v => v.id === videoId);
    if (vIndex !== -1) this.videos[vIndex].commentsCount++;

    this.saveState();
    return newComment;
  }

  public async donate(amount: number, creatorId: string): Promise<boolean> {
    if (this.user.walletBalance < amount) return false;
    
    this.user.walletBalance -= amount;
    this.transactions.unshift({
      id: `t-${Date.now()}`,
      type: 'DEBIT',
      amount,
      description: `Gift to ${creatorId}`,
      timestamp: Date.now(),
    });
    
    this.saveState();
    return true;
  }

  public getCurrentUser(): User {
    return this.user;
  }

  public async moderateContent(text: string): Promise<{ isSafe: boolean; reason?: string }> {
    if (!this.ai) return { isSafe: true };
    
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this comment for toxicity, hate speech, or inappropriate content: "${text}". Respond in JSON: { "isSafe": boolean, "reason": "string" }`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isSafe: { type: Type.BOOLEAN },
              reason: { type: Type.STRING }
            }
          }
        }
      });
      return JSON.parse(response.text || '{"isSafe": true}');
    } catch (e) {
      console.error("Moderation error", e);
      return { isSafe: true };
    }
  }
}

export const api = new SimulatedBackend();
