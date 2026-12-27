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
  apiKey: "AIzaSyB_moa7PLaCznxvkPK7zBrGJr8eg42csHM",
  authDomain: "cheng-e44f2.firebaseapp.com",
  projectId: "cheng-e44f2",
  storageBucket: "cheng-e44f2.firebasestorage.app",
  messagingSenderId: "566800517061",
  appId: "1:566800517061:web:09e9cbc47165c498fa2dac",
  measurementId: "G-KZTY25GFJY"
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
// MESSAGE DISPLAY
// =====================================

function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.className = `message ${type}`;
  message.style.display = "block";
}

function clearMessage() {
  if (!message) return;

  message.textContent = "";
  message.style.display = "none";
}

// =====================================
// BUTTON LOADING
// =====================================

function setLoading(loading, text = "Please wait...") {
  if (!submitBtn) return;

  submitBtn.disabled = loading;
  submitBtn.textContent = loading
    ? text
    : currentMode === "signup"
      ? "Create Account"
      : "Sign In";

  if (googleBtn) {
    googleBtn.disabled = loading;
  }
}

// =====================================
// REDIRECT AFTER SUCCESS
// =====================================

function redirectToLanding() {
  window.location.replace(LANDING_PAGE_URL);
}

// =====================================
// AUTH MODE SWITCHING
// =====================================

function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  if (signupTab) signupTab.classList.toggle("active", isSignup);
  if (signinTab) signinTab.classList.toggle("active", !isSignup);

  if (formTitle) {
    formTitle.textContent = isSignup ? "Create Your Account" : "Welcome Back";
  }

  if (formSubtitle) {
    formSubtitle.textContent = isSignup
      ? "Join the BETA WALLETS community."
      : "Sign in to continue.";
  }

  if (nameField) nameField.style.display = isSignup ? "block" : "none";
  if (confirmField) confirmField.style.display = isSignup ? "block" : "none";

  if (nameInput) nameInput.required = isSignup;
  if (confirmPasswordInput) confirmPasswordInput.required = isSignup;

  if (submitBtn) {
    submitBtn.textContent = isSignup ? "Create Account" : "Sign In";
  }
}

signupTab?.addEventListener("click", () => setMode("signup"));
signinTab?.addEventListener("click", () => setMode("signin"));

// =====================================
// EMAIL SIGN UP / SIGN IN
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
      showMessage("Your password must be at least 6 characters.");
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

      showMessage("Signed in successfully! Redirecting...", "success");
    }

    setTimeout(redirectToLanding, 900);

  } catch (error) {
    console.error("Authentication error:", error);

    const errors = {
      "auth/email-already-in-use":
        "This email already has an account. Please sign in instead.",
      "auth/invalid-email":
        "Please enter a valid email address.",
      "auth/weak-password":
        "Please choose a stronger password.",
      "auth/invalid-credential":
        "Incorrect email or password. Please try again.",
      "auth/user-not-found":
        "No account found with this email. Please sign up first.",
      "auth/wrong-password":
        "Incorrect password. Please try again.",
      "auth/too-many-requests":
        "Too many attempts. Please try again later.",
      "auth/network-request-failed":
        "Network error. Check your internet connection."
    };

    showMessage(
      errors[error.code] || error.message || "Something went wrong. Please try again."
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

    setTimeout(redirectToLanding, 900);

  } catch (error) {
    console.error("Google sign-in error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",
      "auth/popup-blocked":
        "Your browser blocked the popup. Allow popups and try again.",
      "auth/unauthorized-domain":
        "This domain is not authorized in Firebase Authentication.",
      "auth/account-exists-with-different-credential":
        "An account already exists with this email using another sign-in method."
    };

    showMessage(
      errors[error.code] || error.message || "Google sign-in failed."
    );

    setLoading(false);
  }
});

// =====================================
// PASSWORD SHOW / HIDE
// =====================================

document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const field = document.getElementById(targetId);

    if (!field) return;

    const isPassword = field.type === "password";
    field.type = isPassword ? "text" : "password";

    button.textContent = isPassword ? "Hide" : "Show";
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
// INITIAL MODE
// =====================================

setMode("signup");
```
