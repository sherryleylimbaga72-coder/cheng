```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyDrFhFj3J28WF6S1e6c4BXatXGk3Fl3O-g",
  authDomain: "cheng-2.firebaseapp.com",
  projectId: "cheng-2",
  storageBucket: "cheng-2.firebasestorage.app",
  messagingSenderId: "168003426009",
  appId: "1:168003426009:web:7bb40dac089068447590c8"
};

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// =====================================
// REDIRECT DESTINATION
// =====================================

const LANDING_PAGE_URL =
  "https://sites.google.com/view/sherryleylumbago/home";

// =====================================
// HTML ELEMENTS
// =====================================

const authForm = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");
const backLink = document.getElementById("backLink");

let currentMode = "signup";

// =====================================
// MESSAGE HANDLING
// =====================================

function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  if (!message) return;

  message.textContent = "";
  message.className = "message";
}

// =====================================
// LOADING STATE
// =====================================

function setLoading(loading) {
  if (submitBtn) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading
      ? "PLEASE WAIT..."
      : currentMode === "signup"
        ? "CREATE ACCOUNT ♡"
        : "SIGN IN ♡";
  }

  if (googleBtn) {
    googleBtn.disabled = loading;
  }
}

// =====================================
// REDIRECT
// =====================================

function redirectToLanding() {
  window.location.replace(LANDING_PAGE_URL);
}

// =====================================
// SWITCH SIGNUP / SIGNIN
// =====================================

function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab?.classList.toggle("active", isSignup);
  signinTab?.classList.toggle("active", !isSignup);

  if (formTitle) {
    formTitle.textContent = isSignup
      ? "Create Your Account"
      : "Welcome Back";
  }

  if (formSubtitle) {
    formSubtitle.textContent = isSignup
      ? "Join our little world of pretty things."
      : "Welcome back to BETA WALLETS.";
  }

  if (nameField) nameField.style.display = isSignup ? "block" : "none";
  if (confirmField) confirmField.style.display = isSignup ? "block" : "none";

  if (nameInput) nameInput.required = isSignup;
  if (confirmPasswordInput) confirmPasswordInput.required = isSignup;

  setLoading(false);
}

signupTab?.addEventListener("click", () => setMode("signup"));
signinTab?.addEventListener("click", () => setMode("signin"));

// =====================================
// EMAIL SIGNUP / SIGNIN
// =====================================

authForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = nameInput?.value.trim() || "";
  const email = emailInput?.value.trim() || "";
  const password = passwordInput?.value || "";
  const confirmPassword = confirmPasswordInput?.value || "";

  if (!email || !password) {
    showMessage("Please enter your email and password.");
    return;
  }

  if (currentMode === "signup") {
    if (!name) {
      showMessage("Please enter your name.");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    if (currentMode === "signup") {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      showMessage("Account created successfully! Redirecting...", "success");
    } else {
      await signInWithEmailAndPassword(auth, email, password);

      showMessage("Welcome back! Redirecting...", "success");
    }

    setTimeout(redirectToLanding, 1000);

  } catch (error) {
    console.error("Firebase authentication error:", error);

    const errors = {
      "auth/email-already-in-use":
        "This email already has an account. Please sign in.",
      "auth/invalid-email":
        "Please enter a valid email address.",
      "auth/weak-password":
        "Please choose a stronger password.",
      "auth/invalid-credential":
        "Incorrect email or password. Please try again.",
      "auth/user-not-found":
        "No account found. Please sign up first.",
      "auth/wrong-password":
        "Incorrect password. Please try again.",
      "auth/too-many-requests":
        "Too many attempts. Please try again later.",
      "auth/network-request-failed":
        "Network error. Check your internet connection.",
      "auth/operation-not-allowed":
        "Email and Password sign-in is not enabled in Firebase."
    };

    showMessage(
      errors[error.code] || "Something went wrong. Please try again."
    );

    setLoading(false);
  }
});

// =====================================
// GOOGLE SIGN IN
// =====================================

googleBtn?.addEventListener("click", async () => {
  clearMessage();
  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    await signInWithPopup(auth, googleProvider);

    showMessage("Google sign-in successful! Redirecting...", "success");

    setTimeout(redirectToLanding, 1000);

  } catch (error) {
    console.error("Google authentication error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",
      "auth/popup-blocked":
        "Your browser blocked the popup. Allow popups and try again.",
      "auth/unauthorized-domain":
        "Add your Vercel domain to Firebase Authorized domains.",
      "auth/operation-not-allowed":
        "Google sign-in is not enabled in Firebase."
    };

    showMessage(
      errors[error.code] || "Google sign-in failed. Please try again."
    );

    setLoading(false);
  }
});

// =====================================
// SHOW / HIDE PASSWORD
// =====================================

document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.target);

    if (!field) return;

    const show = field.type === "password";
    field.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
  });
});

// =====================================
// BACK TO LANDING PAGE
// =====================================

backLink?.addEventListener("click", (event) => {
  event.preventDefault();
  window.location.href = LANDING_PAGE_URL;
});

// =====================================
// INITIALIZE
// =====================================

setMode("signup");
```
