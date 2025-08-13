import React, { useEffect, useState } from 'react';

const API_BASE = 'http://127.0.0.1:5000/api/comments';

interface CommentSectionProps {
  taskId: string;
  onCommentChange?: () => void;
}

export default function CommentSection({
  taskId,
  onCommentChange,
}: CommentSectionProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newContent, setNewContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/task/${taskId}`);
      if (!res.ok) throw new Error('Failed to fetch comments');
      const data = await res.json();
      setComments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) fetchComments();
  }, [taskId]);

  const handleAdd = async () => {
    if (!newContent.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId, content: newContent }),
      });
      if (!res.ok) throw new Error('Failed to add comment');
      const created = await res.json();
      setComments([...comments, created]);
      setNewContent('');
      onCommentChange?.();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const startEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditingContent(content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingContent('');
  };

  const saveEdit = async (id: string) => {
    if (!editingContent.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingContent }),
      });
      if (!res.ok) throw new Error('Failed to update comment');
      const updated = await res.json();
      setComments(comments.map((c) => (c.id === id ? updated : c)));
      cancelEdit();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const deleteComment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?'))
      return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete comment');
      setComments(comments.filter((c) => c.id !== id));
      onCommentChange?.();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 shadow rounded-lg mt-4">
      {error && <div className="text-red-500 mb-4">Error: {error}</div>}
      {loading ? (
        <p className="text-gray-600">Loading comments...</p>
      ) : (
        <>
          {comments.length === 0 ? (
            <p className="text-gray-500 mb-4">No comments.</p>
          ) : (
            <ul className="space-y-4 mb-6">
              {comments.map(({ id, content }) => (
                <li key={id} className="border rounded-md p-4 bg-gray-50">
                  {editingId === id ? (
                    <>
                      <textarea
                        rows={3}
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        className="w-full p-2 border rounded-md mb-2"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(id)}
                          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-700">{content}</p>
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => startEdit(id, content)}
                          className="px-3 py-1 hover:text-blue-600 border border-blue-600 rounded hover:bg-white bg-blue-600 text-white transition-colors duration-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteComment(id)}
                          className="px-3 py-1 hover:text-red-600 border border-red-600 rounded hover:bg-white bg-red-600 text-white transition-colors duration-200"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <div>
        <h3 className="text-lg font-medium mb-2">Add a Comment</h3>
        <textarea
          rows={3}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          className="w-full p-2 border rounded-md mb-3"
          placeholder="Add comment"
        />
        <button
          onClick={handleAdd}
          disabled={!newContent.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Add Comment
        </button>
      </div>
    </div>
  );
}
