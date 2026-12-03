import { useNavigate } from "react-router-dom";

function Dashboard({ role }) {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("playableUser") || "null"
  );

  const handleLogout = () => {
    sessionStorage.removeItem("playableToken");
    sessionStorage.removeItem("playableUser");

    navigate("/");
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #FFFFFF;
          color: #142B4A;
        }

        .dashboard-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .dashboard-card {
          width: 100%;
          max-width: 500px;
          padding: 40px;
          text-align: center;
          border: 1px solid #E5EAF0;
          border-radius: 18px;
          box-shadow: 0 8px 25px rgba(20, 43, 74, 0.10);
        }

        .dashboard-title {
          color: #142B4A;
          font-size: 30px;
        }

        .dashboard-button {
          width: 100%;
          padding: 14px;
          margin-top: 25px;
          background: #FFD93D;
          color: #142B4A;
          border: none;
          border-radius: 9px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
        }

        .dashboard-button:hover {
          background: #F5C900;
        }
      `}</style>

      <div className="dashboard-page">
        <div className="dashboard-card">

          <h1 className="dashboard-title">PlayAble</h1>

          <h2>
            {role === "student"
              ? "Student Dashboard"
              : "Guardian Dashboard"}
          </h2>

          <p>Welcome, {user?.name}!</p>

          <button
            className="dashboard-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </div>
    </>
  );
}

export default Dashboard;