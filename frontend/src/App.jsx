
import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Edit email states
  const [editingId, setEditingId] = useState(null);
  const [editEmail, setEditEmail] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [editDate, setEditDate] = useState("");

  // Fetch emails from backend
  async function fetchEmails() {
    try {
      setError("");

      const response = await fetch(
        'http://localhost:5000/api/emails'
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch emails");
      }

      setEmails(data.emails || []);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Fetch emails when page loads
  useEffect(() => {
    fetchEmails();
  }, []);

  // Dashboard Statistics
  const totalEmails = emails.length;

  const scheduledEmails = emails.filter(
    (item) => item.status === "scheduled"
  ).length;

  const sentEmails = emails.filter(
    (item) => item.status === "sent"
  ).length;

  const cancelledEmails = emails.filter(
    (item) => item.status === "cancelled"
  ).length;

  const failedEmails = emails.filter(
    (item) => item.status === "failed"
  ).length;

  // Search and filter emails
  const filteredEmails = emails.filter((item) => {
    const search = searchTerm.toLowerCase().trim();

    const emailAddress = String(item.email || "").toLowerCase();
    const emailSubject = String(item.subject || "").toLowerCase();
    const status = String(item.status || "").toLowerCase();

    const matchesSearch =
      emailAddress.includes(search) ||
      emailSubject.includes(search);

    const matchesStatus =
      filterStatus === "all" || status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Schedule email
  async function handleSubmit(e) {
    e.preventDefault();

    if (!email || !subject || !message || !date) {
      alert("Please fill all fields");
      return;
    }

    if (new Date(date) <= new Date()) {
      alert("Select a future date and time");
      return;
    }

    try {
      const response = await fetch(
        'http://localhost:5000/api/schedule',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            subject,
            message,
            date
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      alert(data.message);

      setEmail("");
      setSubject("");
      setMessage("");
      setDate("");

      await fetchEmails();

    } catch (error) {
      alert("Backend Error: " + error.message);
    }
  }

  // Cancel scheduled email
  async function handleCancel(id) {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this email?"
    );

    if (!confirmCancel) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/emails/${id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      alert(data.message || "Email cancelled successfully!");

      await fetchEmails();

    } catch (error) {
      alert("Cancellation Error: " + error.message);
    }
  }

  // Open edit form
  function handleEdit(item) {
    setEditingId(item._id);
    setEditEmail(item.email);
    setEditSubject(item.subject);
    setEditMessage(item.message);

    const localDate = new Date(item.date);
    const timezoneOffset = localDate.getTimezoneOffset() * 60000;

    const formattedDate = new Date(
      localDate.getTime() - timezoneOffset
    ).toISOString().slice(0, 16);

    setEditDate(formattedDate);
  }

  // Close edit form
  function handleCancelEdit() {
    setEditingId(null);
    setEditEmail("");
    setEditSubject("");
    setEditMessage("");
    setEditDate("");
  }

  // Save edited email
  async function handleUpdate(e) {
    e.preventDefault();

    if (!editEmail || !editSubject || !editMessage || !editDate) {
      alert("Please fill all fields");
      return;
    }

    if (new Date(editDate) <= new Date()) {
      alert("Select a future date and time");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/emails/${editingId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: editEmail,
            subject: editSubject,
            message: editMessage,
            date: editDate
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update email");
      }

      alert(data.message || "Email updated successfully!");

      handleCancelEdit();

      await fetchEmails();

    } catch (error) {
      alert("Update Error: " + error.message);
    }
  }

  return (
    <div className="container">

      <h1>📧 Email Scheduler</h1>

      <p>Schedule your emails automatically</p>

      {/* Email Scheduling Form */}
      <form className="email-form" onSubmit={handleSubmit}>

        <h2>Schedule a New Email</h2>

        <label>Receiver Email</label>

        <input
          type="email"
          placeholder="Enter receiver email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Subject</label>

        <input
          type="text"
          placeholder="Enter subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />

        <label>Message</label>

        <textarea
          placeholder="Write your message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <label>Schedule Date and Time</label>

        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <button type="submit">
          Schedule Email
        </button>

      </form>

      {/* Email Dashboard */}
      <div className="dashboard">

        <h2>My Email Dashboard</h2>

        {/* Dashboard Statistics */}
        <div className="stats-container">

          <div className="stat-card">
            <div className="stat-icon">📧</div>
            <h3>Total Emails</h3>
            <p>{totalEmails}</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏰</div>
            <h3>Scheduled</h3>
            <p>{scheduledEmails}</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <h3>Sent</h3>
            <p>{sentEmails}</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon">❌</div>
            <h3>Cancelled</h3>
            <p>{cancelledEmails}</p>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <h3>Failed</h3>
            <p>{failedEmails}</p>
          </div>

        </div>

        <button type="button" onClick={fetchEmails}>
          🔄 Refresh Emails
        </button>

        {/* Search */}
        <input
          type="text"
          placeholder="🔍 Search by email or subject..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Status Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Emails</option>
          <option value="scheduled">Scheduled</option>
          <option value="sent">Sent</option>
          <option value="cancelled">Cancelled</option>
          <option value="failed">Failed</option>
          <option value="processing">Processing</option>
        </select>

        {loading && <p>Loading emails...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && emails.length === 0 && (
          <p>No emails found.</p>
        )}

        {!loading && !error && emails.length > 0 && filteredEmails.length === 0 && (
          <p>No matching emails found.</p>
        )}

        {!loading && !error && filteredEmails.length > 0 && (

          <div className="email-list">

            {filteredEmails.map((item) => (

              <div className="email-card" key={item._id}>

                <h3>{item.subject}</h3>

                <p>
                  <strong>Receiver:</strong> {item.email}
                </p>

                <p>
                  <strong>Message:</strong> {item.message}
                </p>

                <p>
                  <strong>Scheduled Date:</strong>{" "}
                  {new Date(item.date).toLocaleString()}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`status ${item.status}`}>
                    {item.status}
                  </span>
                </p>

                {item.status === 'scheduled' && (
                  <>
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      ✏️ Edit Email
                    </button>

                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => handleCancel(item._id)}
                    >
                      ❌ Cancel Email
                    </button>
                  </>
                )}

                {/* Edit Form */}
                {editingId === item._id && (

                  <form
                    className="edit-form"
                    onSubmit={handleUpdate}
                  >

                    <h3>Edit Scheduled Email</h3>

                    <label>Receiver Email</label>

                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      required
                    />

                    <label>Subject</label>

                    <input
                      type="text"
                      value={editSubject}
                      onChange={(e) => setEditSubject(e.target.value)}
                      required
                    />

                    <label>Message</label>

                    <textarea
                      value={editMessage}
                      onChange={(e) => setEditMessage(e.target.value)}
                      required
                    />

                    <label>Schedule Date and Time</label>

                    <input
                      type="datetime-local"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      required
                    />

                    <button type="submit">
                      Save Changes
                    </button>

                    <button
                      type="button"
                      className="cancel-button"
                      onClick={handleCancelEdit}
                    >
                      Cancel Edit
                    </button>

                  </form>

                )}

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default App;
