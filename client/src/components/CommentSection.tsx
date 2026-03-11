import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_COMMENT, GET_COMMENTS } from '../graphql/operations';
import { Comment } from '../types';

interface CommentSectionProps {
  characterId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ characterId }) => {
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');

  const { data, loading } = useQuery(GET_COMMENTS, {
    variables: { characterId },
    fetchPolicy: 'cache-and-network',
  });

  const [addComment, { loading: submitting }] = useMutation(ADD_COMMENT, {
    refetchQueries: [{ query: GET_COMMENTS, variables: { characterId } }],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    await addComment({
      variables: {
        characterId,
        author: author.trim() || 'Anonymous',
        content: content.trim(),
      },
    });

    setContent('');
    setAuthor('');
  };

  const comments: Comment[] = data?.comments ?? [];

  return (
    <section className="mt-3" data-testid="comment-section">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Comments</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-6">
        <input
          type="text"
          placeholder="Your name (optional)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="bg-gray-100 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-2
            focus:outline-none focus:border-blackish transition-colors"
        />
        <textarea
          placeholder="Write a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          required
          className="bg-gray-100 text-gray-900 placeholder-gray-400 rounded-lg px-4 py-2
            focus:outline-none focus:border-blackish transition-colors resize-none"
          data-testid="comment-input"
        />
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="btn-primary bg-primary-100 self-end hover:bg-secondary-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Posting...' : 'Post Comment'}
        </button>
      </form>

      {loading && <p className="text-gray-400 text-sm">Loading comments...</p>}

      {comments.length === 0 && !loading && (
        <p className="text-gray-500 text-sm italic">No comments yet. Be the first!</p>
      )}

      <ul className="flex flex-col gap-4">
        {comments.map((comment) => (
          <li
            key={comment.id}
            className="rounded-lg p-4 [&:not(:last-child)]:border-b-2"
            data-testid="comment-item"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-blackish text-sm">{comment.author}</span>
              {comment.createdAt && (
                <span className="text-gray-400 text-xs">
                  {new Date(comment.createdAt).toLocaleString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>
            <p className="text-gray-500 text-sm">{comment.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CommentSection;
