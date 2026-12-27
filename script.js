```javascript
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* =================================
   FIREBASE CONFIGURATION
================================= */

const firebaseConfig = {
  apiKey: "AIzaSyB_moa7PLaCznxvkPK7zBrGJr8eg42csHM",
  authDomain: "cheng-e44f2.firebaseapp.com",
  projectId: "cheng-e44f2",
  storageBucket: "cheng-e44f2.firebasestorage.app",
  messagingSenderId: "566800517061",
  appId: "1:566800517061:web:09e9cbc47165c498fa2dac",
  measurementId: "G-KZTY25GFJY"
};

/* =================================
   INITIALIZE FIREBASE
================================= */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* =================================
   REDIRECT URL
================================= */

const LANDING_PAGE_URL = "YOUR-LANDING-PAGE-URL";

/* =================================
   HTML ELEMENTS
================================= */

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput =
  document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const messageBox = document.getElementById("message");

let currentMode = "signup";

/* =================================
   MESSAGE HANDLER
================================= */

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message ${type}`;
}

/* =================================
   SWITCH SIGNUP / SIGN IN
================================= */

function setMode(mode) {
  currentMode = mode;

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  loginTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;
  confirmPasswordInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  confirmPasswordInput.value = "";

  formTitle.textContent = isSignup
    ? "Create Your Account."
    : "Welcome Back.";

  formSubtitle.textContent = isSignup
    ? "Join our little world of pretty things and everyday essentials."
    : "Sign in and continue exploring BETA.";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT ♡"
    : "SIGN IN ♡";

  showMessage("");
}

signupTab.addEventListener("click", () => setMode("signup"));
loginTab.addEventListener("click", () => setMode("login"));

/* =================================
   SHOW / HIDE PASSWORD
================================= */

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const showing = input.type === "text";

    input.type = showing ? "password" : "text";
    button.textContent = showing ? "SHOW" : "HIDE";
  });
});

/* =================================
   FRIENDLY FIREBASE ERRORS
================================= */

function getFriendlyError(error) {
  const errors = {
    "auth/email-already-in-use":
      "An account already exists with this email. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Please choose a stronger password with at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/invalid-credential":
      "Incorrect email or password. Please check your details.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/too-many-requests":
      "Too many attempts. Please wait before trying again.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/operation-not-allowed":
      "Enable Email/Password authentication in Firebase.",

    "auth/invalid-api-key":
      "Firebase API key is invalid. Check your Firebase configuration."
  };

  return errors[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

/* =================================
   SIGN UP AND SIGN IN
================================= */

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();
  const confirmPassword = confirmPasswordInput.value;

  if (currentMode === "signup") {

    if (!name) {
      showMessage("Please enter your name.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      return;
    }
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";

  try {

    if (currentMode === "signup") {

      // CREATE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE USER NAME
      await updateProfile(userCredential.user, {
        displayName: name
      });

      showMessage(
        "Your BETA account has been created! Redirecting...",
        "success"
      );

    } else {

      // SIGN IN
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage(
        "Welcome back! Redirecting...",
        "success"
      );
    }

    // REDIRECT AFTER SUCCESS
    setTimeout(() => {
      window.location.replace(LANDING_PAGE_URL);
    }, 1200);

  } catch (error) {

    showMessage(getFriendlyError(error));

    submitBtn.disabled = false;

    submitBtn.textContent = currentMode === "signup"
      ? "CREATE ACCOUNT ♡"
      : "SIGN IN ♡";
  }
});
```
