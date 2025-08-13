import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CommentSection from '../comment-section/CommentSection';

const API_URL = 'http://127.0.0.1:5000/api/comments/tasks';

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [commentCounts, setCommentCounts] = useState<any>({});
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);

  useEffect(() => {
    axios.get(API_URL).then((res) => {
      setTasks(res.data);
      res.data.forEach((task: any) => {
        fetchCommentCount(task.task_id);
      });
    });
  }, []);

  const fetchCommentCount = async (taskId: string) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:5000/api/comments/task/${taskId}`,
      );
      setCommentCounts((prev: any) => ({
        ...prev,
        [taskId]: res.data.length,
      }));
    } catch (err) {
      console.error('Failed to fetch comment count', err);
    }
  };

  const handleCommentChange = (taskId: string) => {
    fetchCommentCount(taskId);
  };

  const toggleExpand = (taskId: string) => {
    setExpandedTasks((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId],
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">
        Tasks
      </h1>
      {tasks.map((task: any) => {
        const isExpanded = expandedTasks.includes(task.task_id);
        const count = commentCounts[task.task_id] || 0;
        return (
          <div
            key={task.task_id}
            className="bg-white border border-gray-200 rounded-lg shadow p-6 mb-8"
          >
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                {task.title}
              </h2>
              <p className="text-gray-600">{task.description}</p>
            </div>
            <button
              className="text-blue-600 hover:underline mb-4"
              onClick={() => toggleExpand(task.task_id)}
            >
              {isExpanded
                ? 'Hide Comments'
                : `View ${count} Comment${count === 1 ? '' : 's'}`}
            </button>
            {isExpanded && (
              <div className="border-t border-gray-200 pt-4">
                <CommentSection
                  taskId={task.task_id}
                  onCommentChange={() => handleCommentChange(task.task_id)}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
