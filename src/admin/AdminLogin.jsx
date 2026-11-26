
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      navigate("/admin", { replace: true });
    } catch (err) {
      console.error(
        "Firebase login error:",
        err.code,
        err.message
      );

      switch (err.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setError("Incorrect email or password.");
          break;

        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/too-many-requests":
          setError("Too many attempts. Please try again later.");
          break;

        case "auth/network-request-failed":
          setError("Network error. Check your internet connection.");
          break;

        case "auth/operation-not-allowed":
          setError(
            "Email/password login is disabled in Firebase Authentication."
          );
          break;

        case "auth/invalid-api-key":
          setError(
            "Firebase API key is invalid. Check your .env.local configuration."
          );
          break;

        default:
          setError(
            `Login failed: ${err.code || "unknown error"}. Check the browser console.`
          );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">RSH</div>

        <p className="admin-login-eyebrow">
          RAHUL SURGICAL HOUSE
        </p>

        <h1>Welcome back</h1>

        <p className="admin-login-subtitle">
          Sign in to manage your store.
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="admin-email">
            Email address
          </label>

          <input
            id="admin-email"
            type="email"
            placeholder="Enter your admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            disabled={loading}
          />

          <label htmlFor="admin-password">
            Password
          </label>

          <input
            id="admin-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            disabled={loading}
          />

          {error && (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to Admin"}
          </button>
        </form>

        <p className="admin-login-footer">
          Authorized store administrators only.
        </p>
      </div>
    </div>
  );
}
