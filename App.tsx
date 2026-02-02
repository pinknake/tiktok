
import React, { useState, useEffect, useRef } from 'react';
import { Video, User } from './types';
import { api } from './services/api';
import VideoPlayer from './components/VideoPlayer';
import CommentsDrawer from './components/CommentsDrawer';
import WalletModal from './components/WalletModal';

enum AppView {
  FEED = 'FEED',
  EXPLORE = 'EXPLORE',
  UPLOAD = 'UPLOAD',
  INBOX = 'INBOX',
  PROFILE = 'PROFILE'
}

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.FEED);
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [activeCommentVideo, setActiveCommentVideo] = useState<Video | null>(null);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [giftTarget, setGiftTarget] = useState<Video | undefined>();
  const [currentUser, setCurrentUser] = useState<User>(api.getCurrentUser());
  const [loading, setLoading] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    setLoading(true);
    const feed = await api.getFeed(currentUser.id);
    setVideos(feed);
    setLoading(false);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const scrollPos = containerRef.current.scrollTop;
    const height = containerRef.current.clientHeight;
    const index = Math.round(scrollPos / height);
    if (index !== activeVideoIndex) {
      setActiveVideoIndex(index);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate upload delay and logic
    const caption = prompt("Enter caption for your video:");
    if (!caption) return;

    setLoading(true);
    // In a real app, you'd upload the file to storage (Firebase/S3)
    // Here we use a placeholder video for simulation
    await api.uploadVideo({
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hand-holding-smartphone-with-social-media-app-41131-large.mp4',
      caption,
      hashtags: caption.match(/#\w+/g)?.map(t => t.slice(1)) || [],
    });
    
    await loadFeed();
    setActiveView(AppView.FEED);
    setLoading(false);
  };

  const openGifting = (video: Video) => {
    setGiftTarget(video);
    setIsWalletOpen(true);
  };

  const renderContent = () => {
    switch (activeView) {
      case AppView.FEED:
        return (
          <div 
            ref={containerRef}
            onScroll={handleScroll}
            className="h-full w-full overflow-y-scroll snap-y no-scrollbar bg-black"
          >
            {videos.map((video, idx) => (
              <VideoPlayer 
                key={video.id} 
                video={video} 
                isActive={idx === activeVideoIndex}
                onLike={() => {}}
                onComment={(v) => setActiveCommentVideo(v)}
                onDonate={(v) => openGifting(v)}
              />
            ))}
            {loading && (
              <div className="h-full w-full flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        );
      case AppView.PROFILE:
        return (
          <div className="h-full w-full overflow-y-auto bg-neutral-900 pb-24">
            <div className="pt-12 px-6 flex flex-col items-center">
              <img src={currentUser.avatar} className="w-24 h-24 rounded-full border-2 border-red-500 p-1 mb-4" />
              <h1 className="text-xl font-bold">@{currentUser.username}</h1>
              <div className="flex space-x-6 mt-6">
                <div className="flex flex-col items-center">
                  <span className="font-bold">{currentUser.followingCount}</span>
                  <span className="text-xs text-gray-400">Following</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-bold">{(currentUser.followersCount / 1000).toFixed(1)}K</span>
                  <span className="text-xs text-gray-400">Followers</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-bold">{(currentUser.likesReceived / 1000).toFixed(1)}K</span>
                  <span className="text-xs text-gray-400">Likes</span>
                </div>
              </div>
              <p className="mt-4 text-sm text-center max-w-xs">{currentUser.bio}</p>
              <button className="mt-6 border border-white/20 px-8 py-2 rounded-md text-sm font-bold">Edit Profile</button>
            </div>
            
            <div className="grid grid-cols-3 gap-1 mt-10">
              {videos.filter(v => v.userId === currentUser.id).map(v => (
                <div key={v.id} className="aspect-[3/4] bg-neutral-800 relative">
                  <img src={v.thumbnailUrl} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 flex items-center text-xs">
                    <i className="far fa-play-circle mr-1"></i>
                    {v.views.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="h-full w-full flex flex-col items-center justify-center bg-neutral-900">
            <i className="fas fa-hammer text-4xl mb-4 text-white/20"></i>
            <p className="text-white/40 font-bold">Feature under development</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black text-white select-none flex flex-col">
      {/* Dynamic Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {renderContent()}
      </div>

      {/* Persistent Navigation Bar */}
      <div className="h-20 bg-black border-t border-white/10 flex items-center justify-around px-2 pb-safe z-[50]">
        <button onClick={() => setActiveView(AppView.FEED)} className={`flex flex-col items-center space-y-1 ${activeView === AppView.FEED ? 'text-white' : 'text-gray-500'}`}>
          <i className="fas fa-home text-xl"></i>
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button onClick={() => setActiveView(AppView.EXPLORE)} className={`flex flex-col items-center space-y-1 ${activeView === AppView.EXPLORE ? 'text-white' : 'text-gray-500'}`}>
          <i className="fas fa-compass text-xl"></i>
          <span className="text-[10px] font-bold">Explore</span>
        </button>
        <div className="relative">
          <input 
            type="file" 
            id="video-upload" 
            accept="video/*" 
            className="hidden" 
            onChange={handleUpload}
          />
          <label htmlFor="video-upload" className="w-12 h-9 bg-gradient-to-r from-cyan-400 via-white to-pink-500 rounded-lg flex items-center justify-center cursor-pointer active:scale-90 transition-transform">
            <div className="w-[85%] h-[85%] bg-black rounded-md flex items-center justify-center">
              <i className="fas fa-plus text-white text-xs"></i>
            </div>
          </label>
        </div>
        <button onClick={() => setIsWalletOpen(true)} className={`flex flex-col items-center space-y-1 ${activeView === AppView.INBOX ? 'text-white' : 'text-gray-500'}`}>
          <i className="fas fa-wallet text-xl"></i>
          <span className="text-[10px] font-bold">Wallet</span>
        </button>
        <button onClick={() => setActiveView(AppView.PROFILE)} className={`flex flex-col items-center space-y-1 ${activeView === AppView.PROFILE ? 'text-white' : 'text-gray-500'}`}>
          <i className="fas fa-user text-xl"></i>
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </div>

      {/* Modals & Overlays */}
      {activeCommentVideo && (
        <CommentsDrawer 
          video={activeCommentVideo} 
          onClose={() => setActiveCommentVideo(null)} 
        />
      )}
      {isWalletOpen && (
        <WalletModal 
          targetVideo={giftTarget}
          onClose={() => {
            setIsWalletOpen(false);
            setGiftTarget(undefined);
            setCurrentUser(api.getCurrentUser()); // Refresh balance
          }} 
        />
      )}
    </div>
  );
};

export default App;
