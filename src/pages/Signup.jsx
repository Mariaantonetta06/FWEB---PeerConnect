import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../utils/api";
import { setAuthed, setCurrentUser, setToken } from "../utils/storage";

export default function Signup() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      alert("Please fill in all fields");
      return;
    }

    if (name.trim().length < 2) {
      alert("Name must be at least 2 characters");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords don't match");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/api/auth/signup", { name, email, password });

      const token = res?.token || "";
      const user = res?.user || { name, email };

      if (!token) throw new Error("No token returned from server.");

      setToken(token);
      setCurrentUser({ name: user.name || name, email: user.email || email });
      setAuthed(true);

      alert("🎉 Account created successfully!");
      nav("/dashboard");
    } catch (err) {
      alert(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="phone">
        <div className="headerPurple" style={{ paddingBottom: '32px' }}>
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              margin: '0 auto 16px',
              borderRadius: '20px',
              background: 'rgba(255,255,255,0.25)',
              display: 'grid',
              placeItems: 'center',
              fontSize: '40px',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255,255,255,0.3)'
            }}>
              🎓
            </div>
            <div className="brandTitle" style={{ fontSize: '28px', marginBottom: '8px' }}>
              PeerConnect TP
            </div>
            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px', fontWeight: 600 }}>
              Connect. Learn. Grow Together.
            </div>
          </div>
        </div>

        <div className="content">
          <div className="card">
            <div className="h1">Create Account</div>
            <div className="smallText" style={{ marginBottom: '24px' }}>
              Join PeerConnect and start collaborating
            </div>

            <form onSubmit={submit}>
              <div className="field">
                <div className="label">Full Name</div>
                <input
                  className="input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  autoComplete="name"
                  minLength={2}
                />
              </div>

              <div className="field">
                <div className="label">Email Address</div>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@tp.edu.sg"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <div className="label">Password</div>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: 'var(--primary)'
                    }}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <div className="smallText" style={{ marginTop: '8px' }}>
                  Must be at least 6 characters
                </div>
              </div>

              <div className="field">
                <div className="label">Confirm Password</div>
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="new-password"
                />
              </div>

              <button 
                className="primaryBtn" 
                type="submit" 
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <span className="smallText">Already have an account? </span>
              <Link to="/login" className="link">Sign In</Link>
            </div>

            <div className="hintBox" style={{ marginTop: '24px' }}>
              <div className="hintTitle">🔒 Your Privacy Matters</div>
              <div className="hintText">
                We keep your information secure and never share it with third parties.
              </div>
            </div>

            <div className="tagBtn" style={{ marginTop: '16px' }}>
              [CIT2C20 – FULL STACK WEB DEVELOPMENT]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}