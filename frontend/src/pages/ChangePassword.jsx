
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ChangePassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setError("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);

    try {
      const token = sessionStorage.getItem("playableToken");

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Password change failed");
      }

      const user = JSON.parse(
        sessionStorage.getItem("playableUser") || "null"
      );

      if (user?.role === "student") {
        navigate("/student/dashboard");
      } else if (user?.role === "guardian") {
        navigate("/guardian/dashboard");
      } else {
        throw new Error("Invalid user role.");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ visible }) => (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {visible ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.58 10.58a2 2 0 002.83 2.83" />
          <path d="M9.88 5.09A10.8 10.8 0 0112 4.9c5 0 8.27 4.1 9 7.1a9.8 9.8 0 01-2.1 3.8" />
          <path d="M6.61 6.61C4.7 7.8 3.5 9.6 3 12c.73 3 4 7.1 9 7.1 1.1 0 2.1-.2 3-.6" />
        </>
      ) : (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );

  return (
    <>
      <style>{`
        .change-password-page,
        .change-password-page * {
          box-sizing: border-box;
        }

        .change-password-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
          overflow: hidden;
          padding: 35px 20px;
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #f5f8fc 55%,
            #fff9e8 100%
          );
          font-family: Arial, sans-serif;
          color: #142B4A;
        }

        .change-bg-circle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(2px);
          animation: changeFloat 7s ease-in-out infinite;
        }

        .change-circle-one {
          width: 260px;
          height: 260px;
          background: rgba(255, 201, 40, 0.19);
          top: -90px;
          left: -70px;
        }

        .change-circle-two {
          width: 320px;
          height: 320px;
          background: rgba(47, 128, 237, 0.10);
          bottom: -130px;
          right: -90px;
          animation-delay: 2s;
        }

        .change-circle-three {
          width: 90px;
          height: 90px;
          background: rgba(255, 201, 40, 0.25);
          top: 20%;
          right: 12%;
          animation-delay: 1s;
        }

        @keyframes changeFloat {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-22px) rotate(12deg);
          }
        }

        .change-card {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 460px;
          padding: 38px;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid rgba(20, 43, 74, 0.09);
          border-radius: 24px;
          box-shadow:
            0 20px 60px rgba(20, 43, 74, 0.12),
            0 5px 15px rgba(20, 43, 74, 0.04);
          animation: changeCardEnter 0.8s ease both;
          transition: box-shadow 0.3s ease;
        }

        .change-card:hover {
          box-shadow:
            0 25px 70px rgba(20, 43, 74, 0.16),
            0 5px 18px rgba(255, 201, 40, 0.12);
        }

        @keyframes changeCardEnter {
          from {
            opacity: 0;
            transform: translateY(35px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .change-brand {
          text-align: center;
          margin-bottom: 28px;
        }

        .change-brand-icon {
          width: 62px;
          height: 62px;
          margin: 0 auto 12px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #142B4A;
          color: #FFC928;
          border-radius: 19px;
          box-shadow: 0 7px 18px rgba(20, 43, 74, 0.2);
          font-size: 29px;
          font-weight: 900;
          transform: rotate(-5deg);
          transition: transform 0.3s ease;
        }

        .change-brand-icon:hover {
          transform: rotate(5deg) scale(1.08);
        }

        .change-brand h1 {
          margin: 0;
          color: #142B4A;
          font-size: 30px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .change-brand h1 span {
          color: #E9A900;
        }

        .change-brand p {
          margin: 8px 0 0;
          color: #718096;
          font-size: 13px;
          letter-spacing: 1.5px;
          font-weight: 600;
        }

        .change-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .change-heading h2 {
          margin: 0 0 9px;
          font-size: 25px;
          color: #142B4A;
          font-weight: 800;
        }

        .change-heading p {
          margin: 0;
          font-size: 14px;
          line-height: 1.6;
          color: #718096;
        }

        .change-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .change-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 9px;
        }

        .change-field label {
          color: #142B4A;
          font-size: 14px;
          font-weight: 700;
        }

        .change-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .change-input {
          width: 100%;
          padding: 14px 48px 14px 15px;
          border: 1.5px solid #DCE3EC;
          border-radius: 11px;
          background: #F9FBFD;
          color: #142B4A;
          font-size: 15px;
          outline: none;
          transition: all 0.25s ease;
        }

        .change-input::placeholder {
          color: #A0AEC0;
        }

        .change-input:hover {
          border-color: #A8B9CE;
        }

        .change-input:focus {
          background: #FFFFFF;
          border-color: #2F80ED;
          box-shadow: 0 0 0 4px rgba(47, 128, 237, 0.10);
          transform: translateY(-1px);
        }

        .change-eye-button {
          position: absolute;
          right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
          border: none;
          background: transparent;
          color: #718096;
          cursor: pointer;
          transition: color 0.2s ease, transform 0.2s ease;
        }

        .change-eye-button:hover {
          color: #2F80ED;
          transform: scale(1.12);
        }

        .change-hint {
          font-size: 12px;
          color: #718096;
          margin: 0 0 5px;
        }

        .change-error {
          padding: 12px 14px;
          border-radius: 9px;
          background: #FFF0EF;
          border: 1px solid #FFD0CC;
          color: #C0392B;
          font-size: 13px;
          line-height: 1.5;
          animation: errorShake 0.35s ease;
          margin: 4px 0;
        }

        @keyframes errorShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        .change-button {
          width: 100%;
          padding: 15px;
          margin-top: 10px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(135deg, #FFD43B, #FFC107);
          color: #142B4A;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(255, 193, 7, 0.25);
          transition: all 0.25s ease;
        }

        .change-button:hover:not(:disabled) {
          transform: translateY(-3px);
          background: linear-gradient(135deg, #FFE16B, #FFC107);
          box-shadow: 0 10px 22px rgba(255, 193, 7, 0.35);
        }

        .change-button:active:not(:disabled) {
          transform: translateY(0) scale(0.98);
        }

        .change-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .change-footer {
          text-align: center;
          margin: 25px 0 0;
          color: #94A3B8;
          font-size: 12px;
        }

        @media (max-width: 480px) {
          .change-password-page {
            padding: 20px 14px;
          }

          .change-card {
            padding: 27px 22px;
            border-radius: 19px;
          }

          .change-brand h1 {
            font-size: 27px;
          }

          .change-heading h2 {
            font-size: 22px;
          }

          .change-circle-three {
            right: -25px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .change-password-page *,
          .change-password-page *::before,
          .change-password-page *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="change-password-page">

        <div className="change-bg-circle change-circle-one"></div>
        <div className="change-bg-circle change-circle-two"></div>
        <div className="change-bg-circle change-circle-three"></div>

        <div className="change-card">

          <div className="change-brand">
            <div className="change-brand-icon">P</div>

            <h1>
              Play<span>Able</span>
            </h1>

            <p>LEARN • PLAY • GROW</p>
          </div>

          <div className="change-heading">
            <h2>Change Password</h2>
            <p>
              Create a strong new password to keep
              your account secure.
            </p>
          </div>

          <form
            className="change-form"
            onSubmit={handleChangePassword}
          >

            <div className="change-field">
              <label htmlFor="currentPassword">
                Current Password
              </label>

              <div className="change-input-wrapper">
                <input
                  id="currentPassword"
                  className="change-input"
                  type={showCurrent ? "text" : "password"}
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="change-eye-button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showCurrent} />
                </button>
              </div>
            </div>

            <div className="change-field">
              <label htmlFor="newPassword">
                New Password
              </label>

              <div className="change-input-wrapper">
                <input
                  id="newPassword"
                  className="change-input"
                  type={showNew ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="change-eye-button"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showNew} />
                </button>
              </div>

              <p className="change-hint">
                Password must contain at least 8 characters.
              </p>
            </div>

            <div className="change-field">
              <label htmlFor="confirmPassword">
                Confirm New Password
              </label>

              <div className="change-input-wrapper">
                <input
                  id="confirmPassword"
                  className="change-input"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="change-eye-button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showConfirm} />
                </button>
              </div>
            </div>

            {error && (
              <p className="change-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="change-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Updating..." : "Change Password →"}
            </button>

          </form>

          <p className="change-footer">
            © PlayAble | Secure Learning Environment
          </p>

        </div>
      </div>
    </>
  );
}

export default ChangePassword;
