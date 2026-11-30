
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Register.css";
import { Eye, EyeOff } from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordRequirements = [
    {
      label: "At least 8 characters",
      valid: formData.password.length >= 8,
    },
    {
      label: "At least one uppercase letter (A-Z)",
      valid: /[A-Z]/.test(formData.password),
    },
    {
      label: "At least one lowercase letter (a-z)",
      valid: /[a-z]/.test(formData.password),
    },
    {
      label: "At least one number (0-9)",
      valid: /[0-9]/.test(formData.password),
    },
    {
      label: "At least one special character (@, #, !, $)",
      valid: /[^A-Za-z0-9]/.test(formData.password),
    },
  ];

  const allRequirementsMet = passwordRequirements.every(
    (requirement) => requirement.valid
  );

  const handleChange = (e) => {
    setFormData((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!allRequirementsMet) {
      setError("Please meet all password requirements.");
      return;
    }

    if (new TextEncoder().encode(formData.password).length > 72) {
      setError("Password is too long. Maximum is 72 bytes.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", formData);

      navigate("/login", {
        state: { registered: true },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="auth-eyebrow">JOIN THE EXPERIENCE</span>

        <h1>Create your account</h1>

        <p>One account for discovering and booking events.</p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <label>
            Full name
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

         
<label>
  Password
  <div className="password-input-wrapper">
    <input
      type={showPassword ? "text" : "password"}
      name="password"
      placeholder="Create a strong password"
      value={formData.password}
      onChange={handleChange}
      autoComplete="new-password"
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword((current) => !current)}
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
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
                <span>{requirement.valid ? "✓" : "○"}</span>
                {requirement.label}
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
