import React, { useState } from "react";
import axios from "axios";


const FinalExitSummary = () => {
  const [searchId, setSearchId] = useState("");
  const [formData, setFormData] = useState({
    final_feedback: "",
    clearance_status: "",
    exit_remarks: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStartForm = () => {
    if (!searchId.trim()) {
      setError("Please enter a valid Employee ID.");
      return;
    }
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleSubmit = async () => {
    try {
      await axios.post("http://localhost:5000/offboarding/summary", {
        employee_id: searchId.trim(),
        ...formData,
      });
      setMessage("✅ Summary submitted successfully.");
      setError("");
    } catch (err) {
      console.error("❌ Axios error:", err.message);
      setMessage("");
      setError("Error submitting summary. Please try again.");
    }
  };

  return (
    <div className="exit-summary">
      <h2 className="panel-heading">Submit Final Exit Summary</h2>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter Employee ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
        />
        <button onClick={handleStartForm}>Continue</button>
      </div>

      {showForm && (
        <div className="form-section">
          <label>Final Feedback</label>
          <textarea
            name="final_feedback"
            value={formData.final_feedback}
            onChange={handleInputChange}
            placeholder="e.g. Positive attitude, team player, etc."
          />

          <label>Clearance Status</label>
          <input
            type="text"
            name="clearance_status"
            value={formData.clearance_status}
            onChange={handleInputChange}
            placeholder="Cleared / Pending"
          />

          <label>Exit Remarks</label>
          <textarea
            name="exit_remarks"
            value={formData.exit_remarks}
            onChange={handleInputChange}
            placeholder="Any final HR remarks or issues"
          />

          <button onClick={handleSubmit}>Submit Summary</button>
        </div>
      )}

      {message && <p className="success-msg">{message}</p>}
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
};

export default FinalExitSummary;
