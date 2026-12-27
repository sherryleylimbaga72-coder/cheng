
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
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

const REDIRECT_URL =
  "https://sites.google.com/view/sherryleylumbago/home";

// =====================================
// ELEMENTS
// =====================================

const signupForm = document.getElementById("signupForm");
const signupBtn = document.getElementById("signupBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const agree = document.getElementById("agree");

// =====================================
// MESSAGE HANDLER
// =====================================

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

function setLoading(button, loading, originalText) {
  button.disabled = loading;
  button.textContent = loading ? "PLEASE WAIT..." : originalText;
}

// =====================================
// FIREBASE ERROR HANDLER
// =====================================

function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please use another email or sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups and try again.";

    case "auth/account-exists-with-different-credential":
      return "An account already exists using this email with another sign-in method.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase Authentication.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    default:
      console.error("Firebase error:", error);
      return error.message || "Something went wrong. Please try again.";
  }
}

// =====================================
// SET FIREBASE PERSISTENCE
// =====================================

await setPersistence(auth, browserLocalPersistence);

// =====================================
// PASSWORD VISIBILITY
// =====================================

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(
      button.dataset.target
    );

    if (target.type === "password") {
      target.type = "text";
      button.textContent = "HIDE";
    } else {
      target.type = "password";
      button.textContent = "SHOW";
    }
  });
});

// =====================================
// EMAIL AND PASSWORD SIGNUP
// =====================================

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = fullName.value.trim();
  const userEmail = email.value.trim();
  const userPassword = password.value;
  const confirm = confirmPassword.value;

  if (!name) {
    showMessage("Please enter your full name.");
    return;
  }

  if (userPassword.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  if (userPassword !== confirm) {
    showMessage("Your passwords do not match.");
    return;
  }

  if (!agree.checked) {
    showMessage("Please agree to the Terms and Privacy Policy.");
    return;
  }

  setLoading(
    signupBtn,
    true,
    "CREATE MY ACCOUNT"
  );

  try {
    // Create Firebase account
    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

    // Save user's display name
    await updateProfile(userCredential.user, {
      displayName: name
    });

    showMessage(
      "Your account has been created successfully! Redirecting...",
      "success"
    );

    // Redirect after successful registration
    setTimeout(() => {
      window.location.replace(REDIRECT_URL);
    }, 1200);

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(
      signupBtn,
      false,
      "CREATE MY ACCOUNT"
    );
  }
});

// =====================================
// GOOGLE SIGNUP / SIGN IN
// =====================================

googleBtn.addEventListener("click", async () => {
  clearMessage();

  setLoading(
    googleBtn,
    true,
    "Sign up with Google"
  );

  try {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    showMessage(
      "Google authentication successful! Redirecting...",
      "success"
    );

    setTimeout(() => {
      window.location.replace(REDIRECT_URL);
    }, 1200);

  } catch (error) {
    showMessage(getErrorMessage(error));

    setLoading(
      googleBtn,
      false,
      "Sign up with Google"
    );
  }
});
