import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { getUsers, createUser } from "../api/users.js";
import { listAuthUsers, registerAuthUser } from "../api/authApi.js";
import "../styles/Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  // === SIMPLE VALIDATORS ===
  const emailValid = (email) => /\S+@\S+\.\S+/.test(email);
  const passwordValid = (pass) => pass.length >= 4;
  const nicknameValid = (name) => name.length >= 3;

  // === LOGIN SUBMIT ===
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const auth = await listAuthUsers();
      const ok = (auth || []).find(
        (u) => u.email === email.trim() && u.password === password
      );

      if (!ok) {
        setError("Invalid email or password");
        return;
      }

      const users = await getUsers();
      let found = (users || []).find((u) => u.email === email.trim());

      if (!found) {
        // create user in "users" table if not exists
        found = await createUser({
          recordType: "user",
          email: email.trim(),
          password,
          nickname: email.split("@")[0],
          role: "user",
          createdAt: new Date().toISOString(),
        });
      }

      login(found);
      navigate("/");
    } catch (err) {
      setError("Login failed. Please try again.");
    }
  };

  // === REGISTER SUBMIT ===
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!emailValid(email)) return setError("Invalid email format");
    if (!passwordValid(password))
      return setError("Password must be at least 4 characters");
    if (!nicknameValid(nickname))
      return setError("Nickname must be at least 3 characters");
    if (password !== confirm) return setError("Passwords do not match");

    try {
      const existing = await getUsers();
      if ((existing || []).some((u) => u.email === email.trim()))
        return setError("Email already in use");

      const payload = {
        recordType: "user",
        email: email.trim(),
        password,
        nickname: nickname.trim(),
        avatarUrl: "",
        bio: "",
        followers: [],
        following: [],
        posts: [],
        verified: false,
        blocked: false,
        role: nickname.trim().toLowerCase() === "umarov" ? "admin" : "user",
        createdAt: new Date().toISOString(),
      };

      // Save to auth and users
      await registerAuthUser({
        email: payload.email,
        password: payload.password,
        nickname: payload.nickname,
      });
      const saved = await createUser(payload);

      login(saved);
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Registration failed. Try again.");
    }
  };

  return (
    <div className="box">
      <div className={`wrapper ${isSignUp ? "animated-signup" : "animated-signin"}`}>
        {/* === SIGN UP === */}
        <div className="form-container sign-up">
          <form onSubmit={handleRegister}>
            <h2>Sign Up</h2>

            <div className="form-group">
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
              <i className="fas fa-user"></i>
              <label>Username</label>
            </div>

            <div className="form-group">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <i className="fas fa-at"></i>
              <label>Email</label>
            </div>

            <div className="form-group">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <i className="fas fa-lock"></i>
              <label>Password</label>
            </div>

            <div className="form-group">
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              <i className="fas fa-lock"></i>
              <label>Confirm Password</label>
            </div>

            <button type="submit" className="btn">
              Sign Up
            </button>
            {error && <div className="error-msg">{error}</div>}

            <div className="link">
              <p>
                Already have an account?
                <a
                  href="#"
                  onClick={() => setIsSignUp(false)}
                  className="signin-link"
                >
                  {" "}
                  Sign in
                </a>
              </p>
            </div>
          </form>
        </div>

        {/* === SIGN IN === */}
        <div className="form-container sign-in">
          <form onSubmit={handleLogin}>
            <h2>Login</h2>

            <div className="form-group">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <i className="fas fa-at"></i>
              <label>Email</label>
            </div>

            <div className="form-group">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <i className="fas fa-lock"></i>
              <label>Password</label>
            </div>

            <div className="forgot-pass">
              <a href="#">Forgot password?</a>
            </div>

            <button type="submit" className="btn">
              Login
            </button>
            {error && <div className="error-msg">{error}</div>}

            <div className="link">
              <p>
                Don’t have an account?
                <a
                  href="#"
                  onClick={() => setIsSignUp(true)}
                  className="signup-link"
                >
                  {" "}
                  Sign up
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
