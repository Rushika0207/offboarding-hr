// ScheduleInterviews.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ScheduleInterviews = () => {
  const [searchId, setSearchId] = useState('');
  const [employee, setEmployee] = useState(null);
  const [schedule, setSchedule] = useState({
    date: '',
    time: '',
    mode: '',
    interviewer: '',
    notes: ''
  });
  const [allEmployees, setAllEmployees] = useState([]);

  useEffect(() => {
    const fetchAllRequests = async () => {
      try {
        const res = await axios.get('http://localhost:5000/offboarding/requests');
        setAllEmployees(res.data);
      } catch (err) {
        console.error('❌ Error fetching requests:', err.message);
      }
    };

    fetchAllRequests();
  }, []);

  const handleSearch = () => {
    const found = allEmployees.find(
      (emp) => emp.employee_id.toLowerCase() === searchId.trim().toLowerCase()
    );
    if (found) {
      setEmployee(found);
    } else {
      alert('Employee not found.');
      setEmployee(null);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSchedule((prev) => ({ ...prev, [name]: value }));
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();

    if (!employee) {
      alert("Please search and select a valid employee first.");
      return;
    }

    const interviewDateTime = `${schedule.date}T${schedule.time}:00`;

    const payload = {
      employee_id: employee.employee_id,
      interview_date: interviewDateTime,
      mode: schedule.mode,
      interviewer_name: schedule.interviewer,
      notes: schedule.notes
    };

    try {
      await axios.post('http://localhost:5000/offboarding/interviews', payload);
      alert(`✅ Interview scheduled for ${employee.full_name} on ${schedule.date}`);
      setSchedule({ date: '', time: '', mode: '', interviewer: '', notes: '' });
    } catch (err) {
      console.error('❌ Error scheduling interview:', err.response?.data || err.message);
      alert('Failed to schedule interview.');
    }
  };

  return (
    <div className="interview-scheduler">
      <h2>Exit Interview Scheduler (HR)</h2>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter Employee ID (e.g. ATS001)"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {employee ? (
        <div className="result-card">
          <p><strong>Employee ID:</strong> {employee.employee_id}</p>
          <p><strong>Name:</strong> {employee.full_name}</p>
          <p><strong>Department:</strong> {employee.department}</p>

          <form onSubmit={handleScheduleSubmit} className="schedule-form">
            <label>
              Interview Date:
              <input
                type="date"
                name="date"
                value={schedule.date}
                onChange={handleInputChange}
                required
              />
            </label>

            <label>
              Interview Time:
              <input
                type="time"
                name="time"
                value={schedule.time}
                onChange={handleInputChange}
                required
              />
            </label>

            <label>
              Mode:
              <select
                name="mode"
                value={schedule.mode}
                onChange={handleInputChange}
                required
              >
                <option value="">Select</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </label>

            <label>
              Interviewer Name:
              <input
                type="text"
                name="interviewer"
                value={schedule.interviewer}
                onChange={handleInputChange}
                required
              />
            </label>

            <label>
              Notes:
              <textarea
                name="notes"
                value={schedule.notes}
                onChange={handleInputChange}
              />
            </label>

            <button type="submit">Schedule Interview</button>
          </form>
        </div>
      ) : (
        searchId && <p style={{ color: 'red' }}>❌ No employee found for ID: {searchId}</p>
      )}
    </div>
  );
};

export default ScheduleInterviews;
