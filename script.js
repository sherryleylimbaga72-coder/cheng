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

/* =====================================
   FIREBASE CONFIGURATION
===================================== */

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

/* =====================================
   REDIRECT DESTINATION
===================================== */

// Replace this with your PUBLISHED BETA WALLETS LANDING PAGE URL.
const LANDING_PAGE_URL = "YOUR-LANDING-PAGE-URL";

/* =====================================
   GOOGLE PROVIDER
===================================== */

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =====================================
   ELEMENTS
===================================== */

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
const confirmInput = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const messageBox = document.getElementById("message");

/* =====================================
   STATE
===================================== */

let currentMode = "signup";
let redirecting = false;

/* =====================================
   MESSAGE DISPLAY
===================================== */

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

/* =====================================
   REDIRECT
===================================== */

function redirectToLanding() {
  if (redirecting) return;

  redirecting = true;
  showMessage("Success! Redirecting to BETA WALLETS...", "success");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE_URL);
  }, 1000);
}

/* =====================================
   SWITCH SIGNUP / SIGNIN
===================================== */

function setMode(mode) {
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

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT ♡"
    : "SIGN IN ♡";
}

signupTab.addEventListener("click", () => setMode("signup"));
signinTab.addEventListener("click", () => setMode("signin"));

/* =====================================
   SHOW / HIDE PASSWORD
===================================== */

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    const isPassword = input.type === "password";

    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "HIDE" : "SHOW";
  });
});

/* =====================================
   FRIENDLY FIREBASE ERRORS
===================================== */

function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please sign in instead.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Please choose a stronger password.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups and try again.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase Authentication.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

/* =====================================
   EMAIL SIGNUP / SIGNIN
===================================== */

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (redirecting) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();
  const confirmPassword = confirmInput.value;

  if (currentMode === "signup") {
    if (!name) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  submitBtn.disabled = true;
  googleBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";

  try {
    if (currentMode === "signup") {

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(userCredential.user, {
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

    submitBtn.disabled = false;
    googleBtn.disabled = false;

    submitBtn.textContent = currentMode === "signup"
      ? "CREATE ACCOUNT ♡"
      : "SIGN IN ♡";
  }
});

/* =====================================
   GOOGLE SIGN IN
===================================== */

googleBtn.addEventListener("click", async () => {

  if (redirecting) return;

  clearMessage();

  googleBtn.disabled = true;
  submitBtn.disabled = true;
  googleBtn.textContent = "CONNECTING TO GOOGLE...";

  try {

    await signInWithPopup(auth, googleProvider);

    redirectToLanding();

  } catch (error) {

    showMessage(getErrorMessage(error));

    googleBtn.disabled = false;
    submitBtn.disabled = false;

    googleBtn.innerHTML =
      '<span class="google-icon">G</span> Continue with Google';

  }

});

/* =====================================
   CHECK EXISTING AUTHENTICATION
===================================== */

// If the user is already signed in, redirect them.

onAuthStateChanged(auth, (user) => {
  if (user && !redirecting) {
    redirectToLanding();
  }
});
```
