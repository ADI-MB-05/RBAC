import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function AuditLogList() {
  const { token, user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || user?.role !== "Admin") return;
    axios
      .get("http://localhost:5000/admin/logs", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setLogs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token, user]);

  if (user?.role !== "Admin") {
    return <p style={{ color: "gray" }}>Access denied: Admins only</p>;
  }

  if (loading) return <p>Loading logs...</p>;

  return (
    <div style={{ marginTop: "2rem", padding: "1rem" }}>
      <h2 style={{ color: "#2b6777" }}>Audit Logs</h2>

      {logs.length === 0 ? (
        <p>No audit logs found.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#f9f9f9",
            boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
            borderRadius: "8px",
          }}
        >
          <thead style={{ backgroundColor: "#2b6777", color: "white" }}>
            <tr>
              <th style={thStyle}>User</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Action</th>
              <th style={thStyle}>Target</th>
              <th style={thStyle}>Details</th>
              <th style={thStyle}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id}>
                <td style={tdStyle}>{log.actorId?.email || "N/A"}</td>
                <td style={tdStyle}>{log.actorId?.role || "N/A"}</td>
                <td style={tdStyle}>{log.action}</td>
                <td style={tdStyle}>{log.target}</td>
                <td style={tdStyle}>
                  <pre style={{ margin: 0, fontSize: "0.8rem" }}>
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </td>
                <td style={tdStyle}>
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const thStyle = {
  padding: "10px",
  border: "1px solid #ddd",
  textAlign: "left",
};

const tdStyle = {
  padding: "10px",
  border: "1px solid #ddd",
  background: "#fff",
};
