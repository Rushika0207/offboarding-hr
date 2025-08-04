import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import axios from "axios";
import "./hrside.css";

const OffboardingList = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState({});
  const [visibleCard, setVisibleCard] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get("http://localhost:5000/offboarding/requests");
      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this request?")) {
      try {
        await axios.delete(`http://localhost:5000/offboarding/requests/${id}`);
        alert("Request deleted successfully");
        fetchRequests();
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Failed to delete request");
      }
    }
  };

  const handleDeleteSelected = async () => {
    const idsToDelete = Object.keys(selected).filter((id) => selected[id]);
    if (idsToDelete.length === 0) return alert("No requests selected.");
    if (window.confirm(`Delete ${idsToDelete.length} selected?`)) {
      try {
        await Promise.all(
          idsToDelete.map((id) =>
            axios.delete(`http://localhost:5000/offboarding/requests/${id}`)
          )
        );
        alert("Selected requests deleted successfully");
        fetchRequests();
        setSelected({});
      } catch (err) {
        console.error("Batch delete failed:", err);
        alert("Failed to delete selected requests");
      }
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("Clear all requests?")) {
      try {
        await axios.delete("http://localhost:5000/offboarding/requests");
        alert("All requests cleared");
        fetchRequests();
        setSelected({});
      } catch (err) {
        console.error("Clear all failed:", err);
        alert("Failed to clear requests");
      }
    }
  };

  const handleStatusUpdate = async (id, newStatus, currentStatus) => {
    if (currentStatus === "Approved" || currentStatus === "Rejected") {
      return alert("Status already updated once.");
    }
    try {
      await axios.patch(`http://localhost:5000/offboarding/requests/${id}`, {
        status: newStatus,
      });
      alert(`Request ${newStatus}`);
      fetchRequests();
    } catch (err) {
      console.error(`Error updating status to ${newStatus}:`, err);
      alert("Failed to update status");
    }
  };

  const filtered = requests.filter((r) => {
    const matchName =
      r.full_name.toLowerCase().includes(search.toLowerCase()) ||
      r.employee_id.includes(search);
    const matchStatus =
      statusFilter === "All" || (r.status || "Pending") === statusFilter;
    return matchName && matchStatus;
  });

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "—";

  return (
    <div className="offboarding-list">
      <div className="search-actions-bar">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FaSearch className="search-icon-inside" />
            <input
              type="text"
              placeholder="Search by name or ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="search-bar-actions">
          <button onClick={handleClearAll} className="clear-btn">
            Clear Data
          </button>
          <button onClick={handleDeleteSelected} className="delete-selected-btn">
            Delete Selected
          </button>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="status-dropdown"
          >
            <option value="All">All Requests</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <table className="offboarding-table">
        <thead>
          <tr>
            <th>Select</th>
            <th>Emp ID</th>
            <th>Name</th>
            <th>Resign Date</th>
            <th>Last Day</th>
            <th>Status</th>
            <th>View</th>
            <th>Action</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((r) => (
            <tr key={r.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selected[r.id] || false}
                  onChange={() =>
                    setSelected((prev) => ({
                      ...prev,
                      [r.id]: !prev[r.id],
                    }))
                  }
                />
              </td>
              <td>{r.employee_id}</td>
              <td>{r.full_name}</td>
              <td>{formatDate(r.resignation_date)}</td>
              <td>{formatDate(r.last_working_day)}</td>
              <td
                style={{
                  color:
                    r.status === "Approved"
                      ? "green"
                      : r.status === "Rejected"
                      ? "red"
                      : "orange",
                }}
              >
                {r.status || "Pending"}
              </td>
              <td>
                <button className="view-btn" onClick={() => setVisibleCard(r)}>
                  View
                </button>
              </td>
              <td>
                <button
                  className="approve-btn"
                  onClick={() =>
                    handleStatusUpdate(r.id, "Approved", r.status)
                  }
                >
                  Approve
                </button>
                <button
                  className="reject-btn"
                  onClick={() =>
                    handleStatusUpdate(r.id, "Rejected", r.status)
                  }
                >
                  Reject
                </button>
              </td>
              <td>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(r.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {visibleCard && (
        <div className="modal-overlay">
          <div className="modal-card">
            <button className="close-card-btn" onClick={() => setVisibleCard(null)}>
              ✕
            </button>
            <h2>Offboarding Details</h2>
            <div className="leave-detail">
              {Object.entries(visibleCard).map(([key, value]) => {
                if (key === "assets" && value) {
                  const assets = value;
                  return (
                    <div className="detail-row" key={key}>
                      <strong>Assets:</strong>
                      <ul style={{ marginLeft: "10px" }}>
                        {Object.entries(assets).map(([aKey, aVal]) => (
                          <li key={aKey}>
                            {aKey}: {aVal ? "✔️" : "❌"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                } else if (
                  ["resignation_date", "last_working_day", "date_of_joining", "offboarding_date"].includes(key)
                ) {
                  return (
                    <div className="detail-row" key={key}>
                      <strong>{key.replace(/_/g, " ")}:</strong> {formatDate(value)}
                    </div>
                  );
                } else if (key === "resignation_letter" && value) {
                  return (
                    <div className="detail-row" key={key}>
                      <strong>Resignation Letter:</strong>{" "}
                      <a
                        href={`http://localhost:5000/uploads/${value}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="download-link"
                      >
                        Download PDF
                      </a>
                    </div>
                  );
                } else {
                  return (
                    <div className="detail-row" key={key}>
                      <strong>{key.replace(/_/g, " ")}:</strong>{" "}
                      {String(value || "—")}
                    </div>
                  );
                }
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OffboardingList;
