document.addEventListener("DOMContentLoaded", function () {
  const authSection = document.getElementById("auth-section");
  const chatSection = document.getElementById("chat-section");
  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");
  const logoutButton = document.getElementById("logout-button");
  const usernameDisplay = document.getElementById("username-display");
  const statusMessage = document.getElementById("status-message");

  checkAuthStatus();

  registerForm.addEventListener("submit", handleRegister);
  loginForm.addEventListener("submit", handleLogin);
  logoutButton.addEventListener("submit", handleLogout);

  function checkAuthStatus() {
    showAuthSection();
  }

  function showAuthSection() {
    authSection.style.display = "flex";
    chatSection.style.display = "none";
  }

  function showChatSection(username) {
    authSection.style.display = "none";
    chatSection.style.display = "block";
    usernameDisplay.textContent = username;
  }

  function showStatusMessage(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = type;
    setTimeout(() => {
      statusMessage.textContent = "";
      statusMessage.className = "";
    }, 3000);
  }

  async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById("reg-username").value;
    const password = document.getElementById("reg-password").value;

    try {
      const response = await fetch("/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        showStatusMessage(
          "Регистрация успешна! Теперь вы можете войти.",
          "success"
        );
        registerForm.reset();
      } else {
        showStatusMessage(data.message || "Ошибка регистрации", "error");
      }
    } catch (error) {
      showStatusMessage("Ошибка сети", "error");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        showStatusMessage("Вход выполнен успешно!", "success");
        loginForm.reset();
        showChatSection(username);
      } else {
        showStatusMessage(data.message || "Ошибка входа", "error");
      }
    } catch (error) {
      showStatusMessage("Ошибка сети", "error");
    }
  }

  function handleLogout() {
    showAuthSection();
    showStatusMessage("Вы вышли из системы", "success");
  }
});
