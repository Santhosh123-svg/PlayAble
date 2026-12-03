
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ADMIN_API_BASE_URL from "../config/adminApi";

function AdminDashboard() {
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);

  const [students, setStudents] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [resendingId, setResendingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const adminToken = sessionStorage.getItem("playableAdminToken");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${adminToken}`
  });

  const handleLogout = () => {
    sessionStorage.removeItem("playableAdminToken");
    sessionStorage.removeItem("playableAdminUser");
    navigate("/");
  };

  const handleUnauthorized = () => {
    sessionStorage.removeItem("playableAdminToken");
    sessionStorage.removeItem("playableAdminUser");
    navigate("/");
  };

  const request = async (url, options = {}) => {
    const response = await fetch(`${ADMIN_API_BASE_URL}${url}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers
      }
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      throw new Error("Admin session expired. Please login again.");
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  const loadDashboardData = async () => {
    setPageLoading(true);
    setError("");

    try {
      const [usersData, studentsData] = await Promise.all([
        request("/api/admin/users"),
        request("/api/admin/available-students")
      ]);

      setUsers(
        Array.isArray(usersData.users) ? usersData.users : []
      );

      setStudents(
        Array.isArray(studentsData.students)
          ? studentsData.students
          : []
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (!adminToken) {
      navigate("/");
      return;
    }

    loadDashboardData();
  }, []);

  const handleAccountType = (type) => {
    setAccountType(type);
    setSelectedStudents([]);
    setError("");
    setSuccess("");
  };

  const toggleStudent = (studentId) => {
    setSelectedStudents((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId]
    );
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (accountType === "guardian" && selectedStudents.length === 0) {
      setError("Please select at least one Student for this Guardian.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        role: accountType
      };

      if (accountType === "guardian") {
        payload.studentIds = selectedStudents;
      }

      const data = await request("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setSuccess(data.message || "Account created and email sent successfully!");

      setName("");
      setEmail("");
      setSelectedStudents([]);

      await loadDashboardData();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async (userId) => {
    setError("");
    setSuccess("");
    setResendingId(userId);

    try {
      const data = await request(
        `/api/admin/users/${userId}/resend-password`,
        {
          method: "POST"
        }
      );

      setSuccess(data.message || "Temporary password email sent successfully!");

      await loadDashboardData();

    } catch (err) {
      setError(err.message);
    } finally {
      setResendingId(null);
    }
  };

  const studentCount = users.filter(
    (user) => user.role === "student"
  ).length;

  const guardianCount = users.filter(
    (user) => user.role === "guardian"
  ).length;

  const adminUser = JSON.parse(
    sessionStorage.getItem("playableAdminUser") || "null"
  );

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #F7F9FC;
          color: #142B4A;
        }

        .admin-page {
          min-height: 100vh;
          padding-bottom: 50px;
          animation: adminFade 0.6s ease;
        }

        .admin-navbar {
          background: #142B4A;
          color: white;
          padding: 18px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 4px 18px rgba(20,43,74,0.15);
        }

        .admin-brand {
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .admin-brand span {
          color: #FFD93D;
        }

        .admin-nav-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .admin-user {
          font-size: 14px;
          color: #E2E8F0;
        }

        .admin-logout {
          border: 1px solid rgba(255,255,255,0.4);
          background: transparent;
          color: white;
          padding: 9px 17px;
          border-radius: 8px;
          cursor: pointer;
          transition: 0.25s;
        }

        .admin-logout:hover {
          background: #FFD93D;
          color: #142B4A;
          border-color: #FFD93D;
        }

        .admin-container {
          width: 92%;
          max-width: 1200px;
          margin: 35px auto;
        }

        .admin-welcome {
          margin-bottom: 28px;
          animation: slideUp 0.6s ease;
        }

        .admin-welcome h1 {
          font-size: 30px;
          margin: 0 0 9px;
        }

        .admin-welcome p {
          color: #64748B;
          margin: 0;
          line-height: 1.6;
        }

        .admin-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }

        .admin-stat-card {
          background: white;
          border: 1px solid #E5EAF0;
          border-radius: 15px;
          padding: 23px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 5px 18px rgba(20,43,74,0.05);
          transition: transform 0.25s, box-shadow 0.25s;
          animation: slideUp 0.7s ease;
        }

        .admin-stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 25px rgba(20,43,74,0.1);
        }

        .admin-stat-icon {
          width: 52px;
          height: 52px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 13px;
          background: #FFF5C7;
          font-size: 25px;
        }

        .admin-stat-card h3 {
          margin: 0 0 5px;
          font-size: 25px;
        }

        .admin-stat-card p {
          margin: 0;
          font-size: 13px;
          color: #64748B;
        }

        .admin-content-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 24px;
          align-items: start;
        }

        .admin-card {
          background: white;
          border: 1px solid #E5EAF0;
          border-radius: 17px;
          padding: 26px;
          box-shadow: 0 5px 20px rgba(20,43,74,0.05);
          animation: slideUp 0.8s ease;
        }

        .admin-card-title {
          font-size: 21px;
          margin: 0 0 8px;
        }

        .admin-card-description {
          color: #64748B;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 22px;
        }

        .admin-role-options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 22px;
        }

        .admin-role-option {
          border: 1.5px solid #E2E8F0;
          background: white;
          padding: 16px 10px;
          border-radius: 11px;
          cursor: pointer;
          text-align: center;
          color: #142B4A;
          transition: 0.25s;
        }

        .admin-role-option:hover {
          border-color: #FFD93D;
          transform: translateY(-2px);
        }

        .admin-role-option.active {
          border: 2px solid #FFD93D;
          background: #FFFBEB;
          box-shadow: 0 4px 12px rgba(255,217,61,0.15);
        }

        .admin-role-icon {
          font-size: 25px;
          display: block;
          margin-bottom: 7px;
        }

        .admin-field {
          margin-bottom: 17px;
        }

        .admin-field label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .admin-field input {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid #CBD5E1;
          border-radius: 9px;
          font-size: 14px;
          outline: none;
          transition: 0.25s;
          color: #142B4A;
        }

        .admin-field input:focus {
          border-color: #FFD93D;
          box-shadow: 0 0 0 4px rgba(255,217,61,0.16);
        }

        .admin-student-list {
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          max-height: 210px;
          overflow-y: auto;
          padding: 8px;
        }

        .admin-student-option {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px;
          border-radius: 7px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .admin-student-option:hover {
          background: #FFF9E3;
        }

        .admin-student-option input {
          accent-color: #142B4A;
          width: 16px;
          height: 16px;
        }

        .admin-student-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .admin-student-info strong {
          font-size: 13px;
        }

        .admin-student-info small {
          font-size: 12px;
          color: #64748B;
          overflow-wrap: anywhere;
        }

        .admin-no-students {
          padding: 15px;
          font-size: 13px;
          color: #64748B;
          text-align: center;
        }

        .admin-submit {
          width: 100%;
          padding: 14px;
          background: #FFD93D;
          color: #142B4A;
          border: none;
          border-radius: 9px;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          margin-top: 10px;
          transition: 0.25s;
        }

        .admin-submit:hover:not(:disabled) {
          background: #F5C900;
          transform: translateY(-2px);
          box-shadow: 0 7px 16px rgba(245,201,0,0.25);
        }

        .admin-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .admin-message {
          padding: 12px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 16px;
          line-height: 1.5;
          animation: slideUp 0.3s ease;
          overflow-wrap: anywhere;
        }

        .admin-error {
          background: #FEECEC;
          color: #B42318;
          border: 1px solid #F5C2C0;
        }

        .admin-success {
          background: #ECFDF3;
          color: #167647;
          border: 1px solid #B7E4C7;
        }

        .admin-users-card {
          margin-top: 25px;
        }

        .admin-users-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .admin-refresh {
          border: 1px solid #CBD5E1;
          background: white;
          padding: 9px 14px;
          border-radius: 8px;
          cursor: pointer;
          color: #142B4A;
          transition: 0.2s;
        }

        .admin-refresh:hover {
          background: #FFF5C7;
          border-color: #FFD93D;
        }

        .admin-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 650px;
        }

        .admin-table th {
          background: #F1F5F9;
          color: #475569;
          font-size: 12px;
          text-align: left;
          padding: 14px;
        }

        .admin-table td {
          padding: 14px;
          border-bottom: 1px solid #E9EEF4;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .admin-table tr:hover td {
          background: #FFFCED;
        }

        .admin-role-badge {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          background: #FFF5C7;
          color: #795B00;
          font-size: 11px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .admin-status {
          font-size: 11px;
          color: #167647;
          background: #ECFDF3;
          padding: 5px 9px;
          border-radius: 20px;
          display: inline-block;
        }

        .admin-resend {
          border: 1px solid #142B4A;
          background: white;
          color: #142B4A;
          padding: 7px 10px;
          border-radius: 7px;
          cursor: pointer;
          font-size: 11px;
          transition: 0.2s;
        }

        .admin-resend:hover:not(:disabled) {
          background: #142B4A;
          color: white;
        }

        .admin-resend:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .admin-loading {
          text-align: center;
          padding: 50px 15px;
          color: #64748B;
        }

        .admin-spinner {
          width: 35px;
          height: 35px;
          border: 4px solid #E2E8F0;
          border-top-color: #FFD93D;
          border-radius: 50%;
          margin: 0 auto 15px;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes adminFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 850px) {
          .admin-content-grid {
            grid-template-columns: 1fr;
          }

          .admin-stats {
            gap: 12px;
          }

          .admin-stat-card {
            padding: 16px;
          }
        }

        @media (max-width: 600px) {
          .admin-navbar {
            padding: 15px 4%;
          }

          .admin-brand {
            font-size: 23px;
          }

          .admin-user {
            display: none;
          }

          .admin-container {
            width: 94%;
            margin: 25px auto;
          }

          .admin-welcome h1 {
            font-size: 25px;
          }

          .admin-stats {
            grid-template-columns: 1fr;
          }

          .admin-card {
            padding: 19px;
          }

          .admin-users-header {
            align-items: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="admin-page">

        <header className="admin-navbar">
          <div className="admin-brand">
            Play<span>Able</span>
          </div>

          <div className="admin-nav-right">
            <span className="admin-user">
              Admin: {adminUser?.name || "Administrator"}
            </span>

            <button
              className="admin-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="admin-container">

          <section className="admin-welcome">
            <h1>Admin Dashboard 👋</h1>
            <p>
              Manage Student and Guardian accounts and send
              temporary password emails.
            </p>
          </section>

          {error && (
            <div className="admin-message admin-error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-message admin-success">
              {success}
            </div>
          )}

          <section className="admin-stats">

            <div className="admin-stat-card">
              <div className="admin-stat-icon">🎓</div>
              <div>
                <h3>{studentCount}</h3>
                <p>Total Students</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">👨‍👩‍👧</div>
              <div>
                <h3>{guardianCount}</h3>
                <p>Total Guardians</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">📧</div>
              <div>
                <h3>{users.length}</h3>
                <p>Total Accounts</p>
              </div>
            </div>

          </section>

          {pageLoading ? (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              Loading Admin Dashboard...
            </div>
          ) : (
            <>

              <section className="admin-content-grid">

                <div className="admin-card">

                  <h2 className="admin-card-title">
                    Create New Account
                  </h2>

                  <p className="admin-card-description">
                    Create a Student or Guardian account.
                    Temporary password will be sent by email.
                  </p>

                  <form onSubmit={handleCreateAccount}>

                    <label style={{
                      display: "block",
                      fontWeight: 600,
                      fontSize: 14,
                      marginBottom: 10
                    }}>
                      Select Account Type
                    </label>

                    <div className="admin-role-options">

                      <button
                        type="button"
                        className={`admin-role-option ${
                          accountType === "student" ? "active" : ""
                        }`}
                        onClick={() => handleAccountType("student")}
                      >
                        <span className="admin-role-icon">🎓</span>
                        <strong>Student</strong>
                      </button>

                      <button
                        type="button"
                        className={`admin-role-option ${
                          accountType === "guardian" ? "active" : ""
                        }`}
                        onClick={() => handleAccountType("guardian")}
                      >
                        <span className="admin-role-icon">👨‍👩‍👧</span>
                        <strong>Guardian</strong>
                      </button>

                    </div>

                    <div className="admin-field">
                      <label htmlFor="admin-name">Full Name</label>
                      <input
                        id="admin-name"
                        type="text"
                        placeholder="Enter full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="admin-email">Email Address</label>
                      <input
                        id="admin-email"
                        type="email"
                        placeholder="Enter email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    {accountType === "guardian" && (
                      <div className="admin-field">

                        <label>
                          Select Students to Link
                        </label>

                        <div className="admin-student-list">

                          {students.length === 0 ? (
                            <div className="admin-no-students">
                              No available unlinked Students.
                            </div>
                          ) : (
                            students.map((student) => (
                              <label
                                className="admin-student-option"
                                key={student._id || student.id}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedStudents.includes(
                                    student._id || student.id
                                  )}
                                  onChange={() =>
                                    toggleStudent(
                                      student._id || student.id
                                    )
                                  }
                                />

                                <span className="admin-student-info">
                                  <strong>{student.name}</strong>
                                  <small>{student.email}</small>
                                </span>
                              </label>
                            ))
                          )}

                        </div>

                        <small style={{
                          display: "block",
                          marginTop: 8,
                          color: "#64748B"
                        }}>
                          Selected: {selectedStudents.length} Student(s)
                        </small>

                      </div>
                    )}

                    <button
                      type="submit"
                      className="admin-submit"
                      disabled={
                        loading ||
                        (accountType === "guardian" &&
                        students.length === 0)
                      }
                    >
                      {loading
                        ? "Creating Account..."
                        : "✉ Create Account & Send Email"}
                    </button>

                  </form>

                </div>

                <div className="admin-card">

                  <h2 className="admin-card-title">
                    Account Information
                  </h2>

                  <p className="admin-card-description">
                    How account creation works in PlayAble.
                  </p>

                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 18
                  }}>

                    <div>
                      <strong>🎓 Student Account</strong>
                      <p style={{
                        fontSize: 13,
                        color: "#64748B",
                        lineHeight: 1.7
                      }}>
                        Create a Student account using their name
                        and email. The temporary password is sent
                        to their email address.
                      </p>
                    </div>

                    <div>
                      <strong>👨‍👩‍👧 Guardian Account</strong>
                      <p style={{
                        fontSize: 13,
                        color: "#64748B",
                        lineHeight: 1.7
                      }}>
                        Create a Guardian account and select
                        existing unlinked Students to connect
                        their accounts.
                      </p>
                    </div>

                    <div>
                      <strong>📧 Email Process</strong>
                      <p style={{
                        fontSize: 13,
                        color: "#64748B",
                        lineHeight: 1.7
                      }}>
                        The system sends a temporary password
                        email. The user must change it during
                        their first login.
                      </p>
                    </div>

                  </div>

                </div>

              </section>

              <section className="admin-card admin-users-card">

                <div className="admin-users-header">
                  <div>
                    <h2 className="admin-card-title">
                      Account Management
                    </h2>
                    <p className="admin-card-description" style={{
                      marginBottom: 0
                    }}>
                      View created Student and Guardian accounts.
                    </p>
                  </div>

                  <button
                    className="admin-refresh"
                    onClick={loadDashboardData}
                  >
                    ↻ Refresh
                  </button>
                </div>

                <div className="admin-table-wrapper">

                  <table className="admin-table">

                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>

                      {users.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{
                            textAlign: "center",
                            padding: 30,
                            color: "#64748B"
                          }}>
                            No accounts found.
                          </td>
                        </tr>
                      ) : (
                        users.map((user) => (
                          <tr key={user._id || user.id}>

                            <td>{user.name}</td>

                            <td>{user.email}</td>

                            <td>
                              <span className="admin-role-badge">
                                {user.role}
                              </span>
                            </td>

                            <td>
                              <span className="admin-status">
                                {user.accountStatus || "Active"}
                              </span>
                            </td>

                            <td>
                              {user.role !== "admin" && (
                                <button
                                  className="admin-resend"
                                  onClick={() =>
                                    handleResendEmail(
                                      user._id || user.id
                                    )
                                  }
                                  disabled={
                                    resendingId === (user._id || user.id)
                                  }
                                >
                                  {resendingId === (user._id || user.id)
                                    ? "Sending..."
                                    : "Resend Password"}
                                </button>
                              )}
                            </td>

                          </tr>
                        ))
                      )}

                    </tbody>

                  </table>

                </div>

              </section>

            </>
          )}

        </main>

      </div>
    </>
  );
}

export default AdminDashboard;
