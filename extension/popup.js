const API_URL = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", async () => {
  // Elements
  const toggleText = document.getElementById("toggleText");
  const toggleImage = document.getElementById("toggleImage");
  const toggleVideo = document.getElementById("toggleVideo");
  const toggleAudio = document.getElementById("toggleAudio");
  const loggedOutSection = document.getElementById("loggedOut");
  const loggedInSection = document.getElementById("loggedIn");
  const statsSection = document.getElementById("statsSection");
  const userEmailSpan = document.getElementById("userEmail");
  const loginBtn = document.getElementById("loginBtn");
  const googleLoginBtn = document.getElementById("googleLoginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const emailInput = document.getElementById("emailInput");
  const passwordInput = document.getElementById("passwordInput");

  // Load toggle states
  chrome.storage.sync.get(
    ["textEnabled", "imageEnabled", "videoEnabled", "audioEnabled"],
    (res) => {
      toggleText.checked = res.textEnabled ?? true;
      toggleImage.checked = res.imageEnabled ?? true;
      toggleVideo.checked = res.videoEnabled ?? false;
      toggleAudio.checked = res.audioEnabled ?? false;
    },
  );

  // Toggle event listeners
  toggleText.addEventListener("change", () =>
    chrome.storage.sync.set({ textEnabled: toggleText.checked }),
  );
  toggleImage.addEventListener("change", () =>
    chrome.storage.sync.set({ imageEnabled: toggleImage.checked }),
  );
  toggleVideo.addEventListener("change", () =>
    chrome.storage.sync.set({ videoEnabled: toggleVideo.checked }),
  );
  toggleAudio.addEventListener("change", () =>
    chrome.storage.sync.set({ audioEnabled: toggleAudio.checked }),
  );

  // Check if user is logged in
  async function checkAuth() {
    const { authToken, userEmail, userId } = await chrome.storage.local.get([
      "authToken",
      "userEmail",
      "userId",
    ]);

    if (authToken && userEmail) {
      // Verify token is still valid
      try {
        const response = await fetch(`${API_URL}/auth/verify`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });

        if (response.ok) {
          showLoggedIn(userEmail);
          loadStats(authToken);
          return;
        }
      } catch (e) {
        console.error("Auth check failed:", e);
      }

      // Token invalid, clear storage
      await chrome.storage.local.remove(["authToken", "userEmail", "userId"]);
    }

    showLoggedOut();
  }

  function showLoggedIn(email) {
    loggedOutSection.style.display = "none";
    loggedInSection.style.display = "block";
    statsSection.style.display = "block";
    userEmailSpan.textContent = email;
  }

  function showLoggedOut() {
    loggedOutSection.style.display = "block";
    loggedInSection.style.display = "none";
    statsSection.style.display = "none";
  }

  async function loadStats(token) {
    try {
      const response = await fetch(`${API_URL}/users/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const stats = await response.json();
        document.getElementById("totalAnalyzed").textContent =
          stats.totalAnalyzed || 0;
        document.getElementById("totalTransformed").textContent =
          stats.totalTransformed || 0;
        document.getElementById("totalPoints").textContent =
          stats.totalPoints || 0;
      }
    } catch (e) {
      console.error("Failed to load stats:", e);
    }
  }

  // Google Login handler
  googleLoginBtn.addEventListener("click", async () => {
    googleLoginBtn.textContent = "Connexion...";
    googleLoginBtn.disabled = true;

    try {
      // Use launchWebAuthFlow for development (works without Chrome Web Store)
      const clientId =
        "523419302184-adncikquh0la93ocafmi8174ion8c2br.apps.googleusercontent.com";
      const redirectUri = chrome.identity.getRedirectURL();
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent("openid email profile")}`;

      chrome.identity.launchWebAuthFlow(
        { url: authUrl, interactive: true },
        async (responseUrl) => {
          if (chrome.runtime.lastError || !responseUrl) {
            console.error("Google auth error:", chrome.runtime.lastError);
            showError("Erreur de connexion Google");
            resetGoogleButton();
            return;
          }

          // Extract access token from URL
          const urlParams = new URLSearchParams(responseUrl.split("#")[1]);
          const accessToken = urlParams.get("access_token");

          if (!accessToken) {
            showError("Token non reçu");
            resetGoogleButton();
            return;
          }

          // Get user info from Google
          const userInfoResponse = await fetch(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            { headers: { Authorization: `Bearer ${accessToken}` } },
          );

          if (!userInfoResponse.ok) {
            showError("Erreur récupération profil");
            resetGoogleButton();
            return;
          }

          const userInfo = await userInfoResponse.json();

          // Send to our backend for authentication
          const response = await fetch(`${API_URL}/auth/google-extension`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: userInfo.email,
              firstName:
                userInfo.given_name || userInfo.name?.split(" ")[0] || "User",
              lastName:
                userInfo.family_name || userInfo.name?.split(" ")[1] || "",
              googleId: userInfo.sub,
              avatar: userInfo.picture,
            }),
          });

          const data = await response.json();

          if (response.ok && data.token) {
            await chrome.storage.local.set({
              authToken: data.token,
              userEmail: data.user.email,
              userId: data.user.id,
            });

            showLoggedIn(data.user.email);
            loadStats(data.token);
          } else {
            showError(data.message || "Erreur de connexion");
          }

          resetGoogleButton();
        },
      );
    } catch (e) {
      console.error("Google login error:", e);
      showError("Erreur de connexion Google");
      resetGoogleButton();
    }
  });

  function resetGoogleButton() {
    googleLoginBtn.innerHTML = `<svg class="google-icon" viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg> Continuer avec Google`;
    googleLoginBtn.disabled = false;
  }

  // Email/Password Login handler
  loginBtn.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showError("Veuillez remplir tous les champs");
      return;
    }

    loginBtn.textContent = "Connexion...";
    loginBtn.disabled = true;

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        await chrome.storage.local.set({
          authToken: data.token,
          userEmail: data.user.email,
          userId: data.user.id,
        });

        showLoggedIn(data.user.email);
        loadStats(data.token);

        // Clear inputs
        emailInput.value = "";
        passwordInput.value = "";
      } else {
        showError(data.message || "Erreur de connexion");
      }
    } catch (e) {
      console.error("Login error:", e);
      showError("Erreur de connexion au serveur");
    } finally {
      loginBtn.textContent = "Se connecter";
      loginBtn.disabled = false;
    }
  });

  // Logout handler
  logoutBtn.addEventListener("click", async () => {
    // Revoke Google token if exists
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (token) {
        chrome.identity.removeCachedAuthToken({ token }, () => {
          console.log("Google token revoked");
        });
      }
    });

    await chrome.storage.local.remove(["authToken", "userEmail", "userId"]);
    showLoggedOut();
  });

  function showError(message) {
    // Remove existing error
    const existingError = document.querySelector(".error-msg");
    if (existingError) existingError.remove();

    const errorDiv = document.createElement("p");
    errorDiv.className = "error-msg";
    errorDiv.textContent = message;
    loginBtn.parentNode.insertBefore(errorDiv, loginBtn.nextSibling);

    setTimeout(() => errorDiv.remove(), 3000);
  }

  // Initialize
  checkAuth();
});
