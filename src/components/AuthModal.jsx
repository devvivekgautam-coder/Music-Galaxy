import { useEffect, useRef, useState } from "react";
import { useGalaxy } from "../context/GalaxyContext";

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.94 0 3.51.68 4.61 1.72l3.44-3.44C17.95 1.37 15.23 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.01 3.11C6.24 6.86 8.88 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.07-1.66-.21-2.45H12v4.64h6.45c-.28 1.5-1.12 2.77-2.39 3.62l3.87 3c2.26-2.08 3.56-5.15 3.56-8.81z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28L1.28 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.78 1.28 5.39l4.01-3.11z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.76-1.82-6.71-4.95l-4.01 3.11C3.25 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

export default function AuthModal() {
  const {
    authModal,
    closeAuthModal,
    switchAuthMode,
    signInWithEmail,
    signUpWithEmail,
    continueWithGoogle,
  } = useGalaxy();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);

  const isSignup = authModal.mode === "signup";

  useEffect(() => {
    if (!authModal.open) return;
    setErrorMsg("");
    setShowPassword(false);
    const timer = setTimeout(() => {
      if (isSignup) {
        nameRef.current?.focus();
      } else {
        emailRef.current?.focus();
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [authModal.open, isSignup]);

  const handleModeChange = (mode) => {
    setErrorMsg("");
    switchAuthMode(mode);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const result = isSignup
      ? signUpWithEmail({ name, email, password })
      : signInWithEmail({ email, password });

    if (!result.ok && result.error) {
      setErrorMsg(result.error);
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    const res = await continueWithGoogle();
    setGoogleLoading(false);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <div
      className={`pl-modal-overlay ${authModal.open ? "active" : ""}`}
      id="authModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        className="pl-modal-box auth-modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="authModalTitle"
      >
        <button
          type="button"
          className="auth-close-btn"
          aria-label="Close login modal"
          onClick={closeAuthModal}
        >
          <i className="fa-solid fa-xmark" />
        </button>

        {authModal.reason === "playback" && (
          <div className="auth-lock-pill">
            <i className="fa-solid fa-lock" />
            <span>Songs sunne ke liye Login zaroori hai</span>
          </div>
        )}

        <div className="pl-modal-icon">
          <i className="fa-solid fa-user-astronaut" />
        </div>

        <h4 id="authModalTitle">
          {isSignup ? "Naya Account Banayein" : "Music Galaxy Login"}
        </h4>
        <p id="authModalSub">
          {isSignup
            ? "Apna free Music Galaxy account create karein"
            : "Songs play karne ke liye apne account mein sign in karein"}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            className={`auth-tab-btn ${!isSignup ? "active" : ""}`}
            onClick={() => handleModeChange("signin")}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            className={`auth-tab-btn ${isSignup ? "active" : ""}`}
            onClick={() => handleModeChange("signup")}
          >
            Create Account
          </button>
        </div>

        <button
          type="button"
          className="auth-google-btn"
          onClick={handleGoogleClick}
          disabled={googleLoading}
        >
          <GoogleLogo />
          <span>
            {googleLoading ? "Connecting to Google…" : "Continue with Google"}
          </span>
        </button>

        <div className="auth-divider">
          <span>or with email</span>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <input
              ref={nameRef}
              type="text"
              id="authNameInput"
              placeholder="Full Name (e.g. Aryan)"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <input
            ref={emailRef}
            type="email"
            id="authEmailInput"
            placeholder="Email Address"
            maxLength={80}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="auth-password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              id="authPasswordInput"
              placeholder={
                isSignup ? "Create Password (min 6 chars)" : "Password"
              }
              maxLength={64}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="auth-eye-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              <i
                className={`fa-solid ${
                  showPassword ? "fa-eye-slash" : "fa-eye"
                }`}
              />
            </button>
          </div>

          {errorMsg && <div className="auth-error">{errorMsg}</div>}

          <div className="pl-modal-actions">
            <button
              className="pl-cancel"
              type="button"
              onClick={closeAuthModal}
            >
              Later
            </button>
            <button className="pl-confirm" type="submit" id="authSubmitBtn">
              <i className="fa-solid fa-rocket" />
              {isSignup ? "Create Account" : "Sign In"}
            </button>
          </div>
        </form>

        <p className="auth-switch-hint">
          {isSignup ? "Pehle se account hai?" : "Account nahi hai?"}
          <button
            type="button"
            className="auth-switch-link"
            onClick={() => handleModeChange(isSignup ? "signin" : "signup")}
          >
            {isSignup ? "Sign In karein" : "Naya Account banayein"}
          </button>
        </p>
      </div>
    </div>
  );
}
