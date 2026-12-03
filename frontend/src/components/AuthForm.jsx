
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AuthForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      let adminLogin = false;
      let adminData = null;

      // First: Try Local Admin Backend
      try {
        const adminResponse = await fetch(
          "http://127.0.0.1:5001/api/auth/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
          }
        );

        const result = await adminResponse.json();

        if (
          adminResponse.ok &&
          result.success &&
          result.user?.role === "admin"
        ) {
          adminLogin = true;
          adminData = result;
        }
      } catch (adminError) {
        console.log("Local Admin Backend unavailable:", adminError);
      }

      // Admin Login Success
      if (adminLogin) {
        sessionStorage.removeItem("playableToken");
        sessionStorage.removeItem("playableUser");

        sessionStorage.setItem(
          "playableAdminToken",
          adminData.token
        );

        sessionStorage.setItem(
          "playableAdminUser",
          JSON.stringify(adminData.user)
        );

        console.log("Admin authenticated through Local Backend");

        navigate("/admin", { replace: true });
        return;
      }

      // Otherwise: Try Public Backend for Student / Guardian
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      console.log("Public login response:", {
        success: data?.success,
        role: data?.user?.role,
        tokenReceived: Boolean(data?.token)
      });

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed");
      }

      if (!data.user || !data.token) {
        throw new Error("Invalid login response.");
      }

      const role = data.user.role;

      // Admin must authenticate through Local Backend
      if (role === "admin") {
        throw new Error(
          "Admin login failed. Please check Local Admin Backend."
        );
      }

      if (!["student", "guardian"].includes(role)) {
        throw new Error("Invalid account role.");
      }

      sessionStorage.removeItem("playableAdminToken");
      sessionStorage.removeItem("playableAdminUser");

      sessionStorage.setItem("playableToken", data.token);

      sessionStorage.setItem(
        "playableUser",
        JSON.stringify(data.user)
      );

      if (data.mustChangePassword || data.user.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }

      if (role === "student") {
        navigate("/student/dashboard", { replace: true });
      } else {
        navigate("/guardian/dashboard", { replace: true });
      }

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <h1 className="login-logo">PlayAble</h1>

        <p className="login-subtitle">
          Learn • Play • Grow
        </p>

        <h2 className="login-heading">Welcome Back!</h2>

        <p className="login-description">
          Login to continue your journey.
        </p>

        <form className="login-form" onSubmit={handleLogin}>

          <label htmlFor="login-email">Email Address</label>

          <input
            id="login-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="login-password">Password</label>

          <div className="login-password-wrapper">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-eye-button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AuthForm;
