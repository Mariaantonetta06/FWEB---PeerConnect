import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../utils/api";
import { setAuthed, setCurrentUser, setToken } from "../utils/storage";
import { PEERS } from "../data/peers";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });

      const token = res?.token || "";
      const user = res?.user || { email };

      if (!token) throw new Error("No token returned from server.");

      setToken(token);
      setCurrentUser({ name: user.name || "User", email: user.email || email });
      setAuthed(true);

      // Seed peers into MongoDB
      try {
        await api.post("/api/peers/seed", PEERS);
      } catch (seedErr) {
        console.warn("Peer seeding warning:", seedErr);
      }

      nav("/dashboard");
    } catch (err) {
      alert(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async () => {
    setEmail("demo@peerconnect.com");
    setPassword("demo123");
    
    setTimeout(() => {
      document.querySelector('form')?.requestSubmit();
    }, 100);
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
            <div className="h1">Welcome Back!</div>
            <div className="smallText" style={{ marginBottom: '24px' }}>
              Sign in to continue your learning journey
            </div>

            <form onSubmit={submit}>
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
                    autoComplete="current-password"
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
              </div>

              <button 
                className="primaryBtn" 
                type="submit" 
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div style={{ 
              marginTop: '16px', 
              padding: '16px',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center'
            }}>
              <div className="smallText" style={{ marginBottom: '12px' }}>
                Demo Account
              </div>
              <button 
                className="pillBtn ghost" 
                onClick={quickLogin}
                style={{ width: '100%' }}
              >
                🚀 Quick Demo Login
              </button>
            </div>

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <span className="smallText">Don't have an account? </span>
              <Link to="/signup" className="link">Create Account</Link>
            </div>

            <div className="tagBtn" style={{ marginTop: '24px' }}>
              [CIT2C20 – FULL STACK WEB DEVELOPMENT]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}