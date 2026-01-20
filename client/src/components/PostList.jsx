import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import useCan from "../hooks/UseCan";
import "./PostList.css";

export default function PostList() {
  const { token, user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const canCreate = useCan("posts:create");
  const canUpdate = useCan("posts:update:own");
  const canDelete = useCan("posts:delete:own");

  // Fetch posts
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    axios
      .get("http://localhost:5000/posts", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setPosts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  // Create post
  const handleCreate = async () => {
    const title = prompt("Enter post title:");
    const body = prompt("Enter post content:");
    if (!title || !body) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/posts",
        { title, body },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPosts((prev) => [res.data, ...prev]);
      alert("✅ Post created successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ You are not allowed to create a post");
    }
  };

  // Edit post
  const handleEdit = async (id) => {
    const newTitle = prompt("Enter new title:");
    const newBody = prompt("Enter new content:");
    if (!newTitle && !newBody) return;

    try {
      const res = await axios.put(
        `http://localhost:5000/posts/${id}`,
        { title: newTitle, body: newBody },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
      alert("✅ Post updated!");
    } catch (err) {
      console.error(err);
      alert("❌ You can only edit your own posts.");
    }
  };

  // Delete post
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await axios.delete(`http://localhost:5000/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts((prev) => prev.filter((p) => p._id !== id));
      alert("✅ Post deleted successfully");
    } catch (err) {
      console.error(err);
      alert("❌ You can only delete your own posts.");
    }
  };

  if (loading) return <p className="loading-text">Loading posts...</p>;

  return (
    <div className="postlist-container">
      {/* Header section */}
      <div className="postlist-header">
        <h2>Posts</h2>
        {canCreate && (
          <button className="new-post-btn" onClick={handleCreate}>
            + New Post
          </button>
        )}
      </div>

      {/* Posts section */}
      {posts.length === 0 ? (
        <p className="empty-text">No posts available.</p>
      ) : (
        <div className="post-grid">
          {posts.map((p) => (
            <div key={p._id} className="post-card">
              <h3>{p.title}</h3>
              <p>{p.body}</p>

              {(canUpdate || canDelete || user?.role === "Admin") && (
                <div className="post-actions">
                  {(canUpdate || user?.role === "Admin") && (
                    <button className="edit-btn" onClick={() => handleEdit(p._id)}>
                      Edit
                    </button>
                  )}
                  {(canDelete || user?.role === "Admin") && (
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(p._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
