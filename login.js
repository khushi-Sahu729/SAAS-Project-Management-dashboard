// Configuration & Demo Accounts
const AUTH_CONFIG = {
  dashboardUrl: 'dashboard.html',
  demoUser: 'admin@enterprise.com',
  demoPass: 'admin123'
};

// DOM Selectors
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const tenantInput = document.getElementById('tenantDomainInput');
const togglePassBtn = document.getElementById('togglePassBtn');
const submitBtn = document.getElementById('submitLoginBtn');
const authErrorBox = document.getElementById('authErrorBox');
const authErrorMsg = document.getElementById('authErrorMsg');
const closeNoticeBtn = document.getElementById('closeNoticeBtn');
const ssoNotice = document.getElementById('ssoNotice');

// Password Visibility Toggle
if (togglePassBtn) {
  togglePassBtn.addEventListener('click', () => {
    const isHidden = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isHidden ? 'text' : 'password');
    togglePassBtn.innerHTML = isHidden 
      ? '<i class="fa-regular fa-eye-slash"></i>' 
      : '<i class="fa-regular fa-eye"></i>';
  });
}

// Dismiss SSO Info Banner
if (closeNoticeBtn && ssoNotice) {
  closeNoticeBtn.addEventListener('click', () => {
    ssoNotice.style.display = 'none';
  });
}

// Clear Error States on Input
[emailInput, passwordInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('input-error');
    if (authErrorBox) authErrorBox.style.display = 'none';
  });
});

// Display Error Message Helper
function showError(message) {
  if (authErrorMsg && authErrorBox) {
    authErrorMsg.textContent = message;
    authErrorBox.style.display = 'flex';
  }
}

// Form Submission & Authentication Handling
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  const tenant = tenantInput ? tenantInput.value.trim() : '';

  // Clear previous errors
  if (authErrorBox) authErrorBox.style.display = 'none';
  emailInput.classList.remove('input-error');
  passwordInput.classList.remove('input-error');

  // Basic Field Validation
  if (!email || !password) {
    showError('Please enter both your work email and password.');
    if (!email) emailInput.classList.add('input-error');
    if (!password) passwordInput.classList.add('input-error');
    return;
  }

  // Loading Button State
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'Verifying Workspace... <i class="fa-solid fa-spinner fa-spin"></i>';

  setTimeout(() => {
    // Check credentials against demo credentials
    if (email.toLowerCase() === AUTH_CONFIG.demoUser.toLowerCase() && password === AUTH_CONFIG.demoPass) {
      // Store session state
      sessionStorage.setItem('isLoggedIn', 'true');
      sessionStorage.setItem('tenantEmail', email);
      sessionStorage.setItem('tenantDomain', tenant || 'default-node');

      submitBtn.innerHTML = 'Authorized! Redirecting... <i class="fa-solid fa-check"></i>';
      window.location.href = AUTH_CONFIG.dashboardUrl;
    } else {
      // Handle failed login
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Sign In to Workspace</span> <i class="fa-solid fa-arrow-right"></i>';
      
      showError('Invalid work email or password. Please check your credentials.');
      passwordInput.classList.add('input-error');
      passwordInput.focus();
    }
  }, 700);
});