    const loginForm = document.getElementById("loginForm");
    const btnLogin = document.getElementById("btnLogin");

    // Toggle password visibility
        const togglePassword = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');
        
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle eye icon
            const eyeIcon = this.querySelector('i');
            if (type === 'text') {
                eyeIcon.classList.remove('fa-eye');
                eyeIcon.classList.add('fa-eye-slash');
            } else {
                eyeIcon.classList.remove('fa-eye-slash');
                eyeIcon.classList.add('fa-eye');
            }
        });

    function toast(message, type = "info") {
      const container = document.querySelector(".toast-container");

      const bg = type === "success" ? "text-bg-success"
              : type === "danger"  ? "text-bg-danger"
              : type === "warning" ? "text-bg-warning"
              : "text-bg-secondary";

      const el = document.createElement("div");
      el.className = `toast align-items-center ${bg} border-0 mb-2`;
      el.setAttribute("role", "alert");
      el.setAttribute("aria-live", "assertive");
      el.setAttribute("aria-atomic", "true");

      el.innerHTML = `
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      `;

      container.appendChild(el);
      const t = new bootstrap.Toast(el, { delay: 3000 });
      t.show();

      el.addEventListener("hidden.bs.toast", () => el.remove());
    }

    function setLoading(isLoading){
      btnLogin.disabled = isLoading;
      btnLogin.innerHTML = isLoading
        ? `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Signing in...`
        : `Sign in`;
    }

    function showHelp(){
      toast("If you can’t log in, contact your admin or check your VPN/network access.", "warning");
      return false;
    }

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Bootstrap validation styling
      const username = document.getElementById("username");
      const password = document.getElementById("password");
      let ok = true;

      if(!username.value.trim()){ username.classList.add("is-invalid"); ok = false; }
      else username.classList.remove("is-invalid");

      if(!password.value.trim()){ password.classList.add("is-invalid"); ok = false; }
      else password.classList.remove("is-invalid");

      if(!ok) return;

      setLoading(true);

      try {
        // ✅ Your backend should implement this endpoint later
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // If you use cookie-session auth, uncomment:
          // credentials: "include",
          body: JSON.stringify({
            username: username.value.trim(),
            password: password.value
          })
        });

        const data = await res.json().catch(() => ({}));

        if(!res.ok){
          const msg = data?.message || "Login failed. Please check your credentials.";
          toast(msg, "danger");
          setLoading(false);
          return;
        }

        // ✅ If JWT auth:
        // Expecting response like { token: "...", user: { ... } }
        if (data?.token) {
          const remember = document.getElementById("rememberMe").checked;
          if (remember) localStorage.setItem("access_token", data.token);
          else sessionStorage.setItem("access_token", data.token);
        }

        toast("Login successful.", "success");

        // ✅ Change redirect target to your internal main page
        setTimeout(() => {
          window.location.href = "/dashboard.html";
        }, 600);

      } catch (err) {
        toast("Network error. Check server address or VPN.", "danger");
      } finally {
        setLoading(false);
      }
    });