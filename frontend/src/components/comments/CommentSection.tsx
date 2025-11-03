import React, { useState, useEffect } from 'react';
import { Comment, commentAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { ThumbsUp, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CommentSectionProps {
  projectId: number;
}

const CommentSection: React.FC<CommentSectionProps> = ({ projectId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadComments();
  }, [projectId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await commentAPI.getAll(projectId);
      setComments(data);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const comment = await commentAPI.create(projectId, newComment);
      setComments([comment, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to create comment:', error);
      alert('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentAPI.delete(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('Failed to delete comment. Please try again.');
    }
  };

  const handleLikeToggle = async (comment: Comment) => {
    try {
      const result = comment.liked_by_me
        ? await commentAPI.unlike(comment.id)
        : await commentAPI.like(comment.id);

      setComments(comments.map(c =>
        c.id === comment.id
          ? { ...c, like_count: result.like_count, liked_by_me: result.liked_by_me }
          : c
      ));
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">Comments</h2>

      <form onSubmit={handleSubmit} className="mb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={3}
          maxLength={1000}
          disabled={submitting}
        />
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-gray-500">
            {newComment.length}/1000
          </span>
          <Button
            type="submit"
            disabled={!newComment.trim() || submitting}
            variant="default"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </Button>
        </div>
      </form>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading comments...</div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No comments yet. Be the first to comment!
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-medium text-gray-900">
                    {comment.user.email}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
                {(user?.id === comment.user.id || user?.role === 'Admin') && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-red-500 hover:text-red-700"
                    title="Delete comment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-gray-700 mb-3 whitespace-pre-wrap">{comment.content}</p>
              <button
                onClick={() => handleLikeToggle(comment)}
                className={`flex items-center space-x-1 text-sm ${
                  comment.liked_by_me
                    ? 'text-blue-600 font-medium'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                <ThumbsUp
                  className={`w-4 h-4 ${comment.liked_by_me ? 'fill-current' : ''}`}
                />
                <span>{comment.like_count}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
