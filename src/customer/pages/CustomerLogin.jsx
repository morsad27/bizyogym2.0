
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signOut,
} from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../firebase";

import CustomerBrand from "../components/CustomerBrand";

import "../styles/customer-theme.css";
import "./CustomerLogin.css";

function CustomerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getFirebaseError = (errorCode) => {
    switch (errorCode) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";

      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Incorrect email or password.";

      case "auth/user-disabled":
        return "This account has been disabled.";

      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";

      case "auth/network-request-failed":
        return "Network error. Check your internet connection.";

      default:
        return "Unable to log in. Please try again.";
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // Remember Me controls how long Firebase keeps the session.
      await setPersistence(
        auth,
        rememberMe
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // Retrieve the customer's Bizyo profile.
      const customerRef = doc(
        db,
        "customers",
        credential.user.uid
      );

      const customerSnapshot = await getDoc(customerRef);

      if (!customerSnapshot.exists()) {
        await signOut(auth);
        setError(
          "Your account is not registered as a Bizyo customer. Please contact the gym."
        );
        return;
      }

      const profile = customerSnapshot.data();

      if (profile.role !== "customer") {
        await signOut(auth);
        setError("This account is not authorized for customer access.");
        return;
      }

      if (String(profile.status || "").toLowerCase() !== "active") {
        await signOut(auth);
        setError("Your Bizyo customer account is inactive.");
        return;
      }

      navigate("/customer/dashboard", { replace: true });
    } catch (error) {
      console.error("Customer login error:", error);
      setError(getFirebaseError(error.code));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    try {
      setResetLoading(true);

      await sendPasswordResetEmail(auth, email.trim());

      setSuccess(
        "Password reset instructions have been sent to your email."
      );
    } catch (error) {
      console.error("Password reset error:", error);
      setError(getFirebaseError(error.code));
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <main className="customer-theme customer-login-page">

      <div className="customer-login-background">
        <div className="login-background-overlay"></div>
      </div>

      <Link to="/customer" className="login-back-home">
        ← Back to Home
      </Link>

      <section className="customer-login-card">

        <div className="customer-login-brand">
          <CustomerBrand className="login-logo" />

          <div className="login-brand-divider"></div>

          <h1>MEMBER LOGIN</h1>

          <p>Welcome back! Access your Bizyo account.</p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="customer-login-field">
            <label htmlFor="customer-email">
              Email Address
            </label>

            <div className="customer-input-wrapper">
              <span>✉</span>

              <input
                id="customer-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="customer-login-field">
            <label htmlFor="customer-password">
              Password
            </label>

            <div className="customer-input-wrapper">
              <span>🔒</span>

              <input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="customer-login-options">

            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(event.target.checked)
                }
              />

              <span>Remember Me</span>
            </label>

            <button
              type="button"
              className="forgot-password-btn"
              onClick={handleForgotPassword}
              disabled={resetLoading}
            >
              {resetLoading ? "Sending..." : "Forgot Password?"}
            </button>

          </div>

          {error && (
            <div className="customer-login-message error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="customer-login-message success-message">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="customer-login-submit"
            disabled={loading}
          >
            {loading ? "LOGGING IN..." : "LOG IN"}
          </button>

        </form>

        <div className="customer-login-footer">
          <p>
            Don't have a Bizyo account?
          </p>

          <span>
            Visit Bizyo Gym for onsite registration.
          </span>
        </div>

      </section>

      <div className="customer-login-bottom">
        <CustomerBrand className="login-footer-logo" />
        <p>STRONGER. HEALTHIER. HAPPIER.</p>
      </div>

    </main>
  );
}

export default CustomerLogin;
