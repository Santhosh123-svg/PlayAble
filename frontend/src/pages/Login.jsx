
import AuthForm from "../components/AuthForm";

function Login() {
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

        .login-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background:
            radial-gradient(circle at 15% 20%, rgba(255, 217, 61, 0.15), transparent 30%),
            radial-gradient(circle at 85% 80%, rgba(20, 43, 74, 0.08), transparent 30%),
            #FFFFFF;
          overflow: hidden;
          position: relative;
        }

        .login-page::before,
        .login-page::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          animation: floatBubble 7s ease-in-out infinite;
        }

        .login-page::before {
          width: 180px;
          height: 180px;
          background: rgba(255, 217, 61, 0.12);
          top: 8%;
          left: 8%;
        }

        .login-page::after {
          width: 130px;
          height: 130px;
          background: rgba(20, 43, 74, 0.07);
          bottom: 8%;
          right: 10%;
          animation-delay: 2s;
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          padding: 38px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid #E5EAF0;
          border-radius: 20px;
          box-shadow: 0 12px 40px rgba(20, 43, 74, 0.12);
          animation: cardAppear 0.8s ease forwards;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .login-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 18px 48px rgba(20, 43, 74, 0.16);
        }

        .login-logo {
          text-align: center;
          font-size: 38px;
          font-weight: 800;
          letter-spacing: -1px;
          color: #142B4A;
          margin: 0;
          animation: logoAppear 0.9s ease;
        }

        .login-subtitle {
          text-align: center;
          color: #64748B;
          margin-top: 8px;
          font-size: 14px;
          letter-spacing: 1px;
        }

        .login-heading {
          text-align: center;
          margin-top: 32px;
          margin-bottom: 10px;
          font-size: 25px;
          color: #142B4A;
        }

        .login-description {
          text-align: center;
          color: #64748B;
          margin-bottom: 28px;
          font-size: 14px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .login-form label {
          font-weight: 600;
          font-size: 14px;
          color: #142B4A;
        }

        .login-form input {
          padding: 14px;
          border: 1px solid #CBD5E1;
          border-radius: 9px;
          font-size: 15px;
          outline: none;
          width: 100%;
          background: #FFFFFF;
          color: #142B4A;
          transition: border 0.25s ease, box-shadow 0.25s ease;
        }

        .login-form input:focus {
          border: 1.5px solid #FFD93D;
          box-shadow: 0 0 0 4px rgba(255, 217, 61, 0.18);
        }

        .login-password-wrapper {
          position: relative;
          width: 100%;
        }

        .login-password-wrapper input {
          padding-right: 48px;
        }

        .password-eye-button {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          padding: 5px;
          border: none;
          background: transparent;
          color: #64748B;
          cursor: pointer;
          border-radius: 6px;
          transition: color 0.2s ease, background 0.2s ease;
        }

        .password-eye-button:hover {
          color: #142B4A;
          background: #FFF7D1;
        }

        .password-eye-button svg {
          width: 20px;
          height: 20px;
        }

        .login-button {
          width: 100%;
          padding: 14px;
          margin-top: 15px;
          border: none;
          border-radius: 9px;
          background: #FFD93D;
          color: #142B4A;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: background 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
        }

        .login-button:hover:not(:disabled) {
          background: #F5C900;
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(245, 201, 0, 0.3);
        }

        .login-button:active:not(:disabled) {
          transform: scale(0.98);
        }

        .login-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .login-error {
          color: #C0392B;
          font-size: 14px;
          margin: 2px 0;
          padding: 10px;
          background: #FDECEC;
          border-radius: 7px;
          animation: errorAppear 0.3s ease;
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(25px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes logoAppear {
          from {
            opacity: 0;
            letter-spacing: 5px;
          }
          to {
            opacity: 1;
            letter-spacing: -1px;
          }
        }

        @keyframes floatBubble {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-18px);
          }
        }

        @keyframes errorAppear {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 25px;
          }

          .login-logo {
            font-size: 33px;
          }

          .login-heading {
            font-size: 23px;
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

      <AuthForm />
    </>
  );
}

export default Login;
