
import React, { useState, useEffect } from 'react';
import { Video, Comment } from '../types';
import { api } from '../services/api';

interface CommentsDrawerProps {
  video: Video | null;
  onClose: () => void;
}

const CommentsDrawer: React.FC<CommentsDrawerProps> = ({ video, onClose }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (video) {
      loadComments();
    }
  }, [video]);

  const loadComments = async () => {
    if (!video) return;
    const data = await api.getComments(video.id);
    setComments(data);
  };

  const handlePost = async () => {
    if (!video || !newComment.trim() || loading) return;
    
    setLoading(true);
    // AI Moderation check
    const mod = await api.moderateContent(newComment);
    if (!mod.isSafe) {
      alert(`Comment rejected: ${mod.reason}`);
      setLoading(false);
      return;
    }

    const comment = await api.addComment(video.id, newComment);
    setComments([comment, ...comments]);
    setNewComment('');
    setLoading(false);
  };

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black bg-opacity-50 flex flex-col justify-end">
      <div className="bg-neutral-900 w-full h-[65vh] rounded-t-2xl flex flex-col overflow-hidden animate-slide-up">
        <div className="flex justify-between items-center p-4 border-b border-white/10">
          <span className="font-bold text-sm text-center flex-1">{video.commentsCount} comments</span>
          <button onClick={onClose} className="p-1"><i className="fas fa-times"></i></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="flex space-x-3">
              <img src={comment.avatar} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-400 font-bold mb-0.5">@{comment.username}</p>
                <p className="text-sm">{comment.text}</p>
                <div className="flex items-center space-x-4 mt-1">
                  <span className="text-xs text-gray-500">2h</span>
                  <button className="text-xs text-gray-500 font-bold">Reply</button>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <i className="far fa-heart text-gray-400 text-xs"></i>
                <span className="text-[10px] text-gray-500 mt-1">{comment.likes}</span>
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full opacity-40">
              <i className="fas fa-comment-slash text-4xl mb-4"></i>
              <p>No comments yet. Be the first!</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-neutral-800 flex items-center space-x-3 pb-safe">
          <img src={api.getCurrentUser().avatar} alt="" className="w-8 h-8 rounded-full" />
          <input
            type="text"
            placeholder="Add comment..."
            className="flex-1 bg-transparent border-none outline-none text-sm"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handlePost()}
          />
          <button 
            disabled={!newComment.trim() || loading}
            onClick={handlePost}
            className={`font-bold text-sm ${newComment.trim() && !loading ? 'text-red-500' : 'text-gray-600'}`}
          >
            {loading ? <i className="fas fa-spinner animate-spin"></i> : 'Post'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentsDrawer;
