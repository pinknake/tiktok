
import React, { useRef, useEffect, useState } from 'react';
import { Video } from '../types';
import { api } from '../services/api';

interface VideoPlayerProps {
  video: Video;
  isActive: boolean;
  onLike: (id: string) => void;
  onComment: (video: Video) => void;
  onDonate: (video: Video) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, isActive, onLike, onComment, onDonate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(video.isLiked);
  const [likesCount, setLikesCount] = useState(video.likes);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(e => console.log("Autoplay blocked", e));
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = await api.toggleLike(video.id);
    setIsLiked(newState);
    setLikesCount(prev => newState ? prev + 1 : prev - 1);
    onLike(video.id);
  };

  return (
    <div className="relative w-full h-full snap-start bg-black flex items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        src={video.videoUrl}
        className="w-full h-full object-cover"
        loop
        playsInline
        onClick={togglePlay}
      />

      {/* Play/Pause Overlay Icon */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <i className="fas fa-play text-white text-6xl opacity-40"></i>
        </div>
      )}

      {/* Side Actions */}
      <div className="absolute right-4 bottom-24 flex flex-col items-center space-y-6 z-20">
        <div className="flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
          <div className="w-12 h-12 rounded-full border-2 border-white overflow-hidden mb-1">
            <img src={video.userAvatar} alt={video.username} className="w-full h-full object-cover" />
          </div>
          <div className="bg-red-500 rounded-full w-5 h-5 flex items-center justify-center -mt-3 text-white text-[10px]">
            <i className="fas fa-plus"></i>
          </div>
        </div>

        <button onClick={handleLike} className="flex flex-col items-center">
          <i className={`fas fa-heart text-2xl ${isLiked ? 'text-red-500' : 'text-white'}`}></i>
          <span className="text-xs font-semibold mt-1">{likesCount.toLocaleString()}</span>
        </button>

        <button onClick={(e) => { e.stopPropagation(); onComment(video); }} className="flex flex-col items-center">
          <i className="fas fa-comment-dots text-2xl text-white"></i>
          <span className="text-xs font-semibold mt-1">{video.commentsCount.toLocaleString()}</span>
        </button>

        <button onClick={(e) => { e.stopPropagation(); onDonate(video); }} className="flex flex-col items-center">
          <i className="fas fa-gift text-2xl text-yellow-400"></i>
          <span className="text-xs font-semibold mt-1">Gift</span>
        </button>

        <button className="flex flex-col items-center">
          <i className="fas fa-share text-2xl text-white"></i>
          <span className="text-xs font-semibold mt-1">{video.sharesCount.toLocaleString()}</span>
        </button>
      </div>

      {/* Video Info Overlay */}
      <div className="absolute left-4 bottom-20 right-16 pointer-events-none z-10">
        <h3 className="font-bold text-lg pointer-events-auto">@{video.username}</h3>
        <p className="text-sm mt-1 line-clamp-2 pointer-events-auto">{video.caption}</p>
        <div className="flex items-center mt-3 animate-marquee whitespace-nowrap overflow-hidden">
          <i className="fas fa-music text-xs mr-2"></i>
          <span className="text-xs">{video.musicName}</span>
        </div>
      </div>

      {/* Rotating Disk Icon */}
      <div className="absolute right-4 bottom-6 animate-[spin_4s_linear_infinite] z-20">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-800 to-gray-600 border-4 border-gray-900 flex items-center justify-center">
          <img src={video.userAvatar} className="w-6 h-6 rounded-full" alt="disk" />
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
