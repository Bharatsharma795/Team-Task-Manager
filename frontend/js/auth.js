document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#loginForm");
  const signupForm = document.querySelector("#signupForm");
  const logoutBtn = document.querySelector("#logoutBtn");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  if (signupForm) {
    signupForm.addEventListener("submit", handleSignup);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      storage.clearSession();
      window.location.href = "index.html";
    });
  }

  protectPage();
  hydrateUser();
});

async function handleLogin(event) {
  event.preventDefault();
  const message = document.querySelector("#message");
  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());

  try {
    showMessage(message, "Logging in...");
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    const token = data.token || data.jwt;
    const user = data.user || {
      id: data.id,
      name: data.name || data.email,
      email: data.email,
      role: data.role || "MEMBER"
    };

    if (!token) {
      throw new Error("Login succeeded but token was missing from response.");
    }

    storage.setSession(token, user);
    window.location.href = "dashboard.html";
  } catch (error) {
    showMessage(message, error.message);
  }
}

async function handleSignup(event) {
  event.preventDefault();
  const message = document.querySelector("#message");
  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());

  try {
    showMessage(message, "Creating account...");
    await apiRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    showMessage(message, "Account created. Redirecting to login...", true);
    setTimeout(() => {
      window.location.href = "index.html";
    }, 900);
  } catch (error) {
    showMessage(message, error.message);
  }
}

function protectPage() {
  const publicPages = ["index.html", "signup.html", ""];
  const currentPage = window.location.pathname.split("/").pop();

  if (!publicPages.includes(currentPage) && !storage.getToken()) {
    window.location.href = "index.html";
  }
}

function hydrateUser() {
  const user = storage.getUser();
  const nameNode = document.querySelector("#userName");
  const roleNode = document.querySelector("#userRole");

  if (nameNode && user) nameNode.textContent = user.name || user.email || "User";
  if (roleNode && user) roleNode.textContent = user.role || "MEMBER";
}

function isAdmin() {
  const user = storage.getUser();
  return user && String(user.role).toUpperCase() === "ADMIN";
}
