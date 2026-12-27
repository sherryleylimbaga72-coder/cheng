```javascript
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* FIREBASE CONFIG */

const firebaseConfig = {
  apiKey: "AIzaSyB_moa7PLaCznxvkPK7zBrGJr8eg42csHM",
  authDomain: "cheng-e44f2.firebaseapp.com",
  projectId: "cheng-e44f2",
  storageBucket: "cheng-e44f2.firebasestorage.app",
  messagingSenderId: "566800517061",
  appId: "1:566800517061:web:09e9cbc47165c498fa2dac",
  measurementId: "G-KZTY25GFJY"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* REDIRECT URL */

// Replace with your published BETA WALLETS landing page.
const LANDING_PAGE_URL = "YOUR-LANDING-PAGE-URL";

/* GOOGLE */

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* ELEMENTS */

const authForm = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const messageBox = document.getElementById("message");

let currentMode = "signup";
let redirecting = false;

/* MESSAGE */

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

/* LOADING */

function setLoading(loading) {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = "PLEASE WAIT...";
    googleBtn.textContent = "CONNECTING...";
  } else {
    submitBtn.textContent =
      currentMode === "signup" ? "CREATE ACCOUNT ♡" : "SIGN IN ♡";

    googleBtn.innerHTML =
      '<span class="google-icon">G</span> Continue with Google';
  }
}

/* REDIRECT */

function redirectToLanding() {
  if (redirecting) return;

  redirecting = true;
  showMessage("Authentication successful! Redirecting...", "success");

  window.location.replace(LANDING_PAGE_URL);
}

/* SWITCH TABS */

function setMode(mode) {
  if (redirecting) return;

  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;
  confirmInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  formTitle.textContent = isSignup
    ? "Create Your Account"
    : "Welcome Back";

  formSubtitle.textContent = isSignup
    ? "Join the BETA family and discover your new favorite essentials."
    : "Welcome back! Sign in to continue your BETA experience.";

  setLoading(false);
}

signupTab.addEventListener("click", () => {
  setMode("signup");
});

signinTab.addEventListener("click", () => {
  setMode("signin");
});

/* SHOW / HIDE PASSWORD */

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "HIDE" : "SHOW";
  });
});

/* ERROR HANDLING */

function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must be at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/user-not-found":
      "No account found with this email.",

    "auth/wrong-password":
      "Incorrect password.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Allow popups in your browser to use Google sign-in.",

    "auth/unauthorized-domain":
      "Add this website domain to Firebase Authorized domains.",

    "auth/network-request-failed":
      "Check your internet connection and try again."
  };

  return errors[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

/* EMAIL AUTHENTICATION */

authForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (redirecting) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (currentMode === "signup") {
    if (!name) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password !== confirmInput.value) {
      showMessage("Passwords do not match.");
      return;
    }
  }

  setLoading(true);

  try {
    if (currentMode === "signup") {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      redirectToLanding();

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectToLanding();
    }

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

/* GOOGLE SIGN IN */

googleBtn.addEventListener("click", async () => {
  if (redirecting) return;

  clearMessage();
  setLoading(true);

  try {
    await signInWithPopup(auth, googleProvider);
    redirectToLanding();

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});

/* AUTH STATE */

onAuthStateChanged(auth, user => {
  if (user && !redirecting) {
    redirectToLanding();
  }
});
```
