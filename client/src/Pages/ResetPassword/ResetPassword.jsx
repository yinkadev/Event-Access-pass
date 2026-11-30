
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import api from "../../services/api";
import "./ResetPassword.css";


function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "At least one uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "At least one number (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "At least one special character (@, #, !, $)",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const allRequirementsMet = passwordRequirements.every(
    (requirement) => requirement.valid
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!allRequirementsMet) {
      setError("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password is too long. Maximum is 72 bytes.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setMessage(data.message);

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
 <main className="auth-page reset-password-page">
      <section className="auth-card">
        <span className="auth-eyebrow">ACCOUNT SECURITY</span>

        <h1>Create a new password</h1>

        <p>Choose a strong new password for your AccessPass account.</p>

        {message && (
          <div className="auth-success" role="status">
            {message}
            <p>You will be redirected to the login page shortly.</p>
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit}>
            <label>
              New password

              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </label>

            <div className="password-requirements">
              <p>Password must contain:</p>

              {passwordRequirements.map((requirement, index) => (
                <div
                  key={index}
                  className={
                    requirement.valid
                      ? "requirement-valid"
                      : "requirement-invalid"
                  }
                >
                  <span>
                    {requirement.valid ? "✓" : "○"}
                  </span>
                  {requirement.label}
                </div>
              ))}
            </div>

            <label>
              Confirm new password

              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Resetting password..." : "Reset password"}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remember your password? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}

export default ResetPassword;

