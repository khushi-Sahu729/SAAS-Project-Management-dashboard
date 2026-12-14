document.addEventListener('DOMContentLoaded', () => {
  // 1. Auto-select plan if passed via URL (e.g. register.html?tier=pro)
  const urlParams = new URLSearchParams(window.location.search);
  const selectedTier = urlParams.get('tier');

  if (selectedTier) {
    const matchingInput = document.querySelector(`input[name="tenantTier"][value="${selectedTier}"]`);
    if (matchingInput) {
      document.querySelectorAll('.tier-option-card').forEach(c => c.classList.remove('selected'));
      matchingInput.checked = true;
      const parentCard = matchingInput.closest('.tier-option-card');
      if (parentCard) {
        parentCard.classList.add('selected');
      }
    }
  }

  // 2. Interactive Plan Selection Cards
  const tierCards = document.querySelectorAll('.tier-option-card');
  tierCards.forEach(card => {
    card.addEventListener('click', () => {
      tierCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // 3. Real-Time Subdomain Availability Simulator
  const subdomainInput = document.getElementById('subdomainInput');
  const availBadge = document.getElementById('availBadge');

  if (subdomainInput && availBadge) {
    let debounceTimer;

    subdomainInput.addEventListener('input', (e) => {
      // Auto-sanitize for valid subdomains (lowercase, digits, and hyphens)
      const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
      e.target.value = sanitized;

      availBadge.innerHTML = '<span class="avail-dot" style="background:#f59e0b; box-shadow:0 0 6px #f59e0b"></span> Checking...';
      availBadge.style.color = '#f59e0b';
      availBadge.style.borderColor = 'rgba(245, 158, 11, 0.3)';

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (sanitized.length >= 3) {
          availBadge.innerHTML = '<span class="avail-dot"></span> Available';
          availBadge.style.color = '#10b981';
          availBadge.style.borderColor = 'rgba(16, 185, 129, 0.25)';
        } else {
          availBadge.innerHTML = '<span class="avail-dot" style="background:#ef4444; box-shadow:0 0 6px #ef4444"></span> Too short';
          availBadge.style.color = '#ef4444';
          availBadge.style.borderColor = 'rgba(239, 68, 68, 0.3)';
        }
      }, 400);
    });
  }

  // 4. Password Toggle & Entropy Score Meter
  const passwordInput = document.getElementById('masterPassword');
  const toggleBtn = document.getElementById('togglePassword');
  const entropyText = document.getElementById('entropyText');
  const strengthBars = document.querySelectorAll('.strength-bars .bar');

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener('click', () => {
      const isPassword = passwordInput.getAttribute('type') === 'password';
      passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
      toggleBtn.innerHTML = isPassword 
        ? '<i class="fa-regular fa-eye-slash"></i>' 
        : '<i class="fa-regular fa-eye"></i>';
    });

    passwordInput.addEventListener('input', (e) => {
      const val = e.target.value;
      let score = 0;

      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      strengthBars.forEach((bar, index) => {
        bar.className = 'bar';
        if (index < score) {
          bar.classList.add('active');
        }
      });

      if (score <= 1) {
        entropyText.textContent = 'Weak (Entropy: 24-bit)';
        entropyText.style.color = '#ef4444';
      } else if (score <= 3) {
        entropyText.textContent = 'Medium (Entropy: 58-bit)';
        entropyText.style.color = '#f59e0b';
      } else {
        entropyText.textContent = 'Strong (Entropy: 84-bit)';
        entropyText.style.color = '#00d2ff';
      }
    });
  }

  // 5. Deploy Workspace Handler
  const deployBtn = document.getElementById('deployBtn');
  if (deployBtn) {
    deployBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const sub = subdomainInput.value.trim() || 'acme';
      deployBtn.disabled = true;
      deployBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Provisioning Isolation Schemas...';

      setTimeout(() => {
        deployBtn.innerHTML = '<i class="fa-solid fa-check"></i> Tenant Created! Redirecting...';
        deployBtn.style.background = '#10b981';
        
        setTimeout(() => {
          alert(`Workspace provisioned successfully at https://${sub}.yourapp.com!`);
          window.location.href = 'index.html';
        }, 800);
      }, 1600);
    });
  }
});