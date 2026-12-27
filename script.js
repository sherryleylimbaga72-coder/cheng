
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDrFhFj3J28WF6S1e6c4BXatXGk3Fl3O-g",
  authDomain: "cheng-2.firebaseapp.com",
  projectId: "cheng-2",
  storageBucket: "cheng-2.firebasestorage.app",
  messagingSenderId: "168003426009",
  appId: "1:168003426009:web:7bb40dac089068447590c8"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// REDIRECT DESTINATION
const LANDING_PAGE_URL =
  "https://sites.google.com/view/sherryleylumbago/home";

// HTML ELEMENTS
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
const confirmPasswordInput =
  document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");
const backLink = document.getElementById("backLink");

let isSignup = true;

// AUTH PERSISTENCE
await setPersistence(auth, browserLocalPersistence);

// SHOW MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// CLEAR MESSAGE
function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// BUTTON LOADING STATE
function setLoading(loading, text = "") {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? "Please wait..."
    : text || (isSignup ? "Create Account" : "Sign In");
}

// SWITCH BETWEEN SIGN UP AND SIGN IN
function switchMode(signup) {
  isSignup = signup;

  clearMessage();

  signupTab.classList.toggle("active", signup);
  signinTab.classList.toggle("active", !signup);

  nameField.hidden = !signup;
  confirmField.hidden = !signup;

  formTitle.textContent = signup
    ? "Create Your Account"
    : "Welcome Back";

  formSubtitle.textContent = signup
    ? "Join the world of pretty little essentials."
    : "Sign in to continue your BETA experience.";

  submitBtn.textContent = signup
    ? "Create Account"
    : "Sign In";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";
}

signupTab.addEventListener("click", () => switchMode(true));
signinTab.addEventListener("click", () => switchMode(false));

// EMAIL SIGN UP / SIGN IN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!email || !password) {
    showMessage("Please complete your email and password.");
    return;
  }

  if (isSignup && !name) {
    showMessage("Please enter your name.");
    return;
  }

  if (isSignup && password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    return;
  }

  if (isSignup && password.length < 6) {
    showMessage("Password must be at least 6 characters.");
    return;
  }

  setLoading(true);

  try {
    if (isSignup) {
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      await updateProfile(userCredential.user, {
        displayName: name
      });

      showMessage("Account created successfully!", "success");
    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage("Login successful!", "success");
    }

    window.location.replace(LANDING_PAGE_URL);

  } catch (error) {
    console.error("Authentication error:", error);

    const errorMessages = {
      "auth/email-already-in-use":
        "This email already has an account. Please sign in instead.",

      "auth/invalid-email":
        "Please enter a valid email address.",

      "auth/weak-password":
        "Please choose a stronger password.",

      "auth/user-not-found":
        "No account was found with this email.",

      "auth/wrong-password":
        "Incorrect password. Please try again.",

      "auth/invalid-credential":
        "Incorrect email or password.",

      "auth/too-many-requests":
        "Too many attempts. Please try again later.",

      "auth/network-request-failed":
        "Network error. Check your internet connection.",

      "auth/operation-not-allowed":
        "This sign-in method is not enabled in Firebase."
    };

    showMessage(
      errorMessages[error.code] ||
      "Something went wrong. Please try again."
    );

  } finally {
    setLoading(false);
  }
});

// GOOGLE SIGN IN
googleBtn.addEventListener("click", async () => {
  clearMessage();
  setLoading(true);

  try {
    await signInWithPopup(auth, googleProvider);

    showMessage("Google sign-in successful!", "success");

    window.location.replace(LANDING_PAGE_URL);

  } catch (error) {
    console.error("Google sign-in error:", error);

    const errorMessages = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",

      "auth/popup-blocked":
        "Your browser blocked the Google sign-in popup.",

      "auth/unauthorized-domain":
        "This website domain is not authorized in Firebase.",

      "auth/operation-not-allowed":
        "Google sign-in is not enabled in Firebase."
    };

    showMessage(
      errorMessages[error.code] ||
      "Google sign-in failed. Please try again."
    );

  } finally {
    setLoading(false);
  }
});

// PASSWORD SHOW / HIDE
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const input = document.getElementById(targetId);

    if (!input) return;

    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";

    button.textContent = isPassword ? "Hide" : "Show";
  });
});

// BACK TO LANDING PAGE
if (backLink) {
  backLink.href = LANDING_PAGE_URL;
}

// INITIAL MODE
switchMode(true);
```
