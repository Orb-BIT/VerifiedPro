(function () {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const userName = sessionStorage.getItem('vp_user_name') || 'Demo User';
  const initials = (userName.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2) || 'DU').toUpperCase();
  const nav = document.getElementById('nav');
  const mobileToggle = document.getElementById('vpMobileToggle');
  const mobileMenu = document.getElementById('vpMobileMenu');
  const userMenu = document.getElementById('vpUserMenu');
  const userTrigger = document.getElementById('vpUserTrigger');
  const toastStack = document.getElementById('toastStack');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function showToast(message, type) {
    if (!toastStack) return;
    const toast = document.createElement('div');
    toast.className = 'toast-msg' + (type === 'success' ? ' is-success' : '') + (type === 'error' ? ' is-error' : '');
    toast.textContent = message;
    toastStack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    window.setTimeout(() => {
      toast.classList.remove('show');
      window.setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function signOut() {
    sessionStorage.removeItem('vp_logged_in');
    sessionStorage.removeItem('vp_logged_in_user_email');
    sessionStorage.removeItem('vp_user_name');
    sessionStorage.removeItem('vp_user_verified');
    if (window.vpPageTransitionTo) window.vpPageTransitionTo('login.html', { replace: true });
    else window.location.replace('login.html');
  }

  function showSignOutModal() {
    const backdrop = document.getElementById('vpModalBackdrop');
    const modal = document.getElementById('vpSignOutModal');
    if (backdrop && modal) {
      backdrop.classList.add('show');
      modal.classList.add('show');
    }
  }

  function closeSignOutModal() {
    const backdrop = document.getElementById('vpModalBackdrop');
    const modal = document.getElementById('vpSignOutModal');
    if (backdrop && modal) {
      backdrop.classList.remove('show');
      modal.classList.remove('show');
    }
  }

  function showForgotPasswordPopup() {
    let stack = document.getElementById('vpForgotNoticeStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'vpForgotNoticeStack';
      stack.setAttribute('aria-live', 'polite');
      stack.setAttribute('aria-atomic', 'true');
      stack.style.position = 'fixed';
      stack.style.top = '20px';
      stack.style.right = '20px';
      stack.style.left = 'auto';
      stack.style.zIndex = '10000';
      stack.style.display = 'flex';
      stack.style.flexDirection = 'column';
      stack.style.gap = '12px';
      stack.style.pointerEvents = 'none';
      document.body.appendChild(stack);
    }

    const notice = document.createElement('div');
    notice.style.boxSizing = 'border-box';
    notice.style.minWidth = '280px';
    notice.style.maxWidth = 'min(360px, calc(100vw - 40px))';
    notice.style.borderRadius = '14px';
    notice.style.background = 'rgba(255,255,255,0.96)';
    notice.style.color = '#10211f';
    notice.style.boxShadow = '0 24px 50px rgba(0,0,0,0.22)';
    notice.style.border = '1px solid rgba(13,148,136,0.10)';
    notice.style.borderLeft = '4px solid #0d9488';
    notice.style.padding = '14px 16px';
    notice.style.opacity = '0';
    notice.style.transform = 'translateX(120%)';
    notice.style.transition = 'opacity .3s ease, transform .3s ease';
    notice.innerHTML = '<div style="margin:0 0 4px;font-size:0.94rem;font-weight:800;color:#0f172a;">Forgot Password</div><div style="margin:0;font-size:0.84rem;line-height:1.5;color:#475569;">An administrator has received your password reset request and will be in touch shortly.</div>';
    stack.appendChild(notice);

    requestAnimationFrame(function () {
      notice.style.opacity = '1';
      notice.style.transform = 'translateX(0)';
    });

    window.setTimeout(function () {
      notice.style.opacity = '0';
      notice.style.transform = 'translateX(120%)';
      window.setTimeout(function () {
        notice.remove();
      }, 300);
    }, 2800);
  }

  function closeForgotPasswordPopup() {
    const popup = document.getElementById('vpForgotPopup');
    if (popup) {
      popup.classList.remove('show');
    }
  }


  const POLICY_CONTENT = {
    privacy: {
      title: 'Privacy Policy',
      body: `
        <p><strong>Last Updated: April 25, 2026</strong></p>
        <p>At VerifiedPro, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.</p>
        <h4>Information We Collect</h4>
        <ul>
          <li>Personal Information: Name, email address, phone number, location</li>
          <li>Service Information: Booking history, service preferences, ratings and reviews</li>
          <li>Usage Data: How you interact with our platform</li>
        </ul>
        <h4>How We Use Your Information</h4>
        <ul>
          <li>To connect you with verified professionals</li>
          <li>To process your bookings and payments</li>
          <li>To improve our services and user experience</li>
          <li>To send you important updates about your bookings</li>
        </ul>
        <h4>Data Security</h4>
        <p>We implement industry-standard security measures to protect your personal information. All data is encrypted during transmission.</p>
        <h4>Your Rights</h4>
        <p>You have the right to access, correct, or delete your personal information. Contact us at privacy@verifiedpro.ph for any privacy concerns.</p>
        <h4>Cookies</h4>
        <p>We use cookies to enhance your browsing experience. See our Cookie Policy for more details.</p>
        <h4>Contact Us</h4>
        <p>If you have questions about this Privacy Policy, contact us at hello@verifiedpro.ph</p>
      `
    },
    terms: {
      title: 'Terms of Service',
      body: `
        <p><strong>Last Updated: April 25, 2026</strong></p>
        <p>Welcome to VerifiedPro! By using our platform, you agree to these Terms of Service.</p>
        <h4>1. Platform Overview</h4>
        <p>VerifiedPro connects customers with verified service professionals. We facilitate bookings but are not responsible for the actual services provided.</p>
        <h4>2. User Accounts</h4>
        <p>You must provide accurate information when creating an account. You are responsible for maintaining the confidentiality of your login credentials.</p>
        <h4>3. Booking Services</h4>
        <ul>
          <li>All bookings are subject to professional availability</li>
          <li>Cancellation policies vary by service category</li>
          <li>You agree to pay the quoted price for services rendered</li>
        </ul>
        <h4>4. Verified Professional Standards</h4>
        <p>Professionals on our platform undergo background verification. However, we recommend customers exercise due diligence.</p>
        <h4>5. Payments and Refunds</h4>
        <ul>
          <li>Payments are processed securely through our platform</li>
          <li>Refunds are issued according to our satisfaction guarantee policy</li>
          <li>Disputes must be reported within 7 days of service completion</li>
        </ul>
        <h4>6. User Conduct</h4>
        <p>You agree not to:</p>
        <ul>
          <li>Post false or misleading information</li>
          <li>Harass professionals or other users</li>
          <li>Attempt to book services outside the platform</li>
        </ul>
        <h4>7. Limitation of Liability</h4>
        <p>VerifiedPro is not liable for damages beyond the amount paid for the service in question.</p>
        <h4>8. Modifications</h4>
        <p>We may update these terms at any time. Continued use constitutes acceptance.</p>
        <h4>9. Contact</h4>
        <p>For questions about these terms, email legal@verifiedpro.ph</p>
      `
    },
    cookies: {
      title: 'Cookie Policy',
      body: `
        <p><strong>Last Updated: April 25, 2026</strong></p>
        <h4>What Are Cookies?</h4>
        <p>Cookies are small text files stored on your device when you visit our website. They help us remember your preferences and improve your experience.</p>
        <h4>How We Use Cookies</h4>
        <h4>Essential Cookies (Always Active)</h4>
        <p>These cookies are necessary for the platform to function:</p>
        <ul>
          <li>Authentication cookies (keep you logged in)</li>
          <li>Security cookies (protect against fraud)</li>
          <li>Session cookies (remember your cart and bookings)</li>
        </ul>
        <h4>Functional Cookies</h4>
        <p>These cookies enhance your experience:</p>
        <ul>
          <li>Remember your theme preference (Light/Dark)</li>
          <li>Remember your language settings</li>
          <li>Save your favorite professionals</li>
        </ul>
        <h4>Analytics Cookies</h4>
        <p>We use these to understand how users interact with our platform:</p>
        <ul>
          <li>Page views and navigation patterns</li>
          <li>Feature usage statistics</li>
          <li>Performance monitoring</li>
        </ul>
        <h4>Marketing Cookies</h4>
        <p>These cookies help us show relevant service recommendations:</p>
        <ul>
          <li>Service categories you browse</li>
          <li>Location-based professional suggestions</li>
        </ul>
        <h4>Managing Cookies</h4>
        <p>You can control cookies through your browser settings:</p>
        <ul>
          <li>Chrome: Settings → Privacy → Cookies</li>
          <li>Safari: Preferences → Privacy</li>
          <li>Firefox: Options → Privacy &amp; Security</li>
        </ul>
        <h4>Your Choices</h4>
        <p>By using VerifiedPro, you consent to our use of cookies. You may disable non-essential cookies in your browser settings, but this may affect platform functionality.</p>
        <h4>Contact Us</h4>
        <p>For cookie-related questions: cookies@verifiedpro.ph</p>
      `
    }
  };

  const PROFESSIONAL_DIRECTORY = {
    'marco-reyes': { name: 'Marco Reyes', category: 'Master Plumber', rating: '4.9', service: 'Plumbing' },
    'luz-torres': { name: 'Luz Torres', category: 'Licensed Electrician', rating: '4.8', service: 'Electrical' },
    'sofia-aquino': { name: 'Sofia Aquino', category: 'Cleaning Expert', rating: '5.0', service: 'Cleaning' },
    'jose-dela-cruz': { name: 'Jose Dela Cruz', category: 'HVAC Technician', rating: '4.7', service: 'Aircon & HVAC' },
    'pedro-navarro': { name: 'Pedro Navarro', category: 'Carpentry Specialist', rating: '4.8', service: 'Carpentry' },
    'nina-cruz': { name: 'Nina Cruz', category: 'Painting Contractor', rating: '4.9', service: 'Painting' },
    'leo-santos': { name: 'Leo Santos', category: 'Pest Control Expert', rating: '4.7', service: 'Pest Control' },
    'isabel-dela-pena': { name: 'Isabel Dela Peña', category: 'Landscape Designer', rating: '4.8', service: 'Landscaping' }
  };

  const DEMO_BOOKINGS = [
    { service: 'Plumbing Service', professional: 'Marco Reyes', date: 'April 15, 2026', status: 'Completed', price: '₱850' },
    { service: 'Electrical Service', professional: 'Luz Torres', date: 'March 28, 2026', status: 'Completed', price: '₱900' },
    { service: 'Cleaning Service', professional: 'Sofia Aquino', date: 'April 10, 2026', status: 'Completed', price: '₱750' }
  ];

  function readJsonFromStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function showPolicyModal(type) {
    const policy = POLICY_CONTENT[type];
    const overlay = document.getElementById('policyModalOverlay');
    const title = document.getElementById('policyModalTitle');
    const body = document.getElementById('policyModalBody');
    if (!policy || !overlay || !title || !body) return;
    title.textContent = policy.title;
    body.innerHTML = policy.body;
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('policy-modal-open');
    const closeButton = overlay.querySelector('.policy-modal-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closePolicyModal() {
    const overlay = document.getElementById('policyModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('policy-modal-open');
  }

  function showDeleteAccountModal() {
    const backdrop = document.getElementById('vpDeleteBackdrop');
    const modal = document.getElementById('vpDeleteAccountModal');
    if (backdrop && modal) {
      backdrop.classList.add('show');
      modal.classList.add('show');
    }
  }

  function closeDeleteAccountModal() {
    const backdrop = document.getElementById('vpDeleteBackdrop');
    const modal = document.getElementById('vpDeleteAccountModal');
    if (backdrop && modal) {
      backdrop.classList.remove('show');
      modal.classList.remove('show');
    }
  }

  function getInitialsFromName(name) {
    return (String(name || '').trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2) || 'DU').toUpperCase();
  }

  function initProfilePage() {
    const profileEnhancements = document.getElementById('profileEnhancements');
    if (!profileEnhancements) return;

    const changePhotoBtn = document.getElementById('changePhotoBtn');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const updatePasswordBtn = document.getElementById('updatePasswordBtn');
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const emailAddress = document.getElementById('emailAddress');
    const phoneNumber = document.getElementById('phoneNumber');
    const locationCity = document.getElementById('locationCity');
    const emailError = document.getElementById('emailError');
    const bio = document.getElementById('bio');
    const bioCounter = document.getElementById('bioCounter');
    const cardName = document.getElementById('profileCardName');
    const cardEmail = document.getElementById('profileCardEmail');
    const avatarInitials = document.getElementById('profileAvatarInitials');
    const completionPercent = document.getElementById('profileCompletionPercent');
    const completionBar = document.getElementById('profileCompletionBar');
    const completionList = document.getElementById('profileCompletionList');
    const favoriteList = document.getElementById('favoriteProfessionalsList');
    const bookingList = document.getElementById('bookingHistoryList');
    const emailPrefInputs = Array.from(document.querySelectorAll('[data-email-pref]'));
    const passwordFields = ['currentPassword', 'newPassword', 'confirmPassword'].map(id => document.getElementById(id));

    function updateCounter() {
      if (!bio || !bioCounter) return;
      const current = bio.value.length;
      bioCounter.textContent = current + '/300';
      bioCounter.classList.toggle('limit-near', current >= 250 && current < 300);
      bioCounter.classList.toggle('limit-hit', current >= 300);
    }

    function validateEmail() {
      if (!emailAddress) return true;
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.value.trim());
      emailAddress.classList.toggle('is-invalid', !valid);
      if (emailError) emailError.hidden = valid;
      return valid;
    }

    function updateProfileCompletion() {
      const fullName = ((firstName && firstName.value.trim()) || '') + ((lastName && lastName.value.trim()) ? ' ' + lastName.value.trim() : '');
      const checks = [
        { label: 'Full Name', value: fullName.trim(), weight: 10 },
        { label: 'Email', value: emailAddress && emailAddress.value.trim(), weight: 10 },
        { label: 'Phone Number', value: phoneNumber && phoneNumber.value.trim(), weight: 15 },
        { label: 'Location/City', value: locationCity && locationCity.value.trim(), weight: 15 },
        { label: 'Bio', value: bio && bio.value.trim(), weight: 20 }
      ];
      const score = checks.reduce((sum, item) => sum + (item.value ? item.weight : 0), 0);
      if (completionPercent) completionPercent.textContent = score + '%';
      if (completionBar) completionBar.style.width = score + '%';
      if (completionList) {
        completionList.innerHTML = checks.map(item => `
          <span class="${item.value ? 'is-complete' : ''}">
            <i class="bi ${item.value ? 'bi-check-circle-fill' : 'bi-circle'}"></i>${item.label}
          </span>
        `).join('');
      }
    }

    function normalizeFavoriteEntry(entry) {
      if (typeof entry === 'string') {
        return PROFESSIONAL_DIRECTORY[entry] ? { id: entry, ...PROFESSIONAL_DIRECTORY[entry] } : null;
      }
      if (entry && typeof entry === 'object') {
        const id = entry.id || entry.proId || entry.professionalId;
        const fromDirectory = id && PROFESSIONAL_DIRECTORY[id] ? PROFESSIONAL_DIRECTORY[id] : {};
        return {
          id: id || (entry.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: entry.name || entry.proName || fromDirectory.name || 'Saved Professional',
          category: entry.category || entry.service || fromDirectory.category || 'Verified Professional',
          rating: entry.rating || fromDirectory.rating || '5.0',
          service: entry.service || fromDirectory.service || entry.category || 'Service'
        };
      }
      return null;
    }

    function renderFavorites() {
      if (!favoriteList) return;
      const storedFavorites = readJsonFromStorage('vp_favorite_professionals', []);
      const favorites = Array.isArray(storedFavorites) ? storedFavorites.map(normalizeFavoriteEntry).filter(Boolean) : [];
      if (!favorites.length) {
        favoriteList.innerHTML = `
          <div class="profile-empty-state">
            <i class="bi bi-heart"></i>
            <p>You haven't saved any professionals yet. Click the heart icon on any professional to save them!</p>
            <a class="svc-lnk" href="professionals.html">Browse Professionals <i class="bi bi-arrow-right"></i></a>
          </div>
        `;
        return;
      }
      favoriteList.innerHTML = favorites.map(favorite => `
        <div class="favorite-profile-card">
          <div class="favorite-profile-top">
            <div class="favorite-profile-avatar">${getInitialsFromName(favorite.name)}</div>
            <div>
              <strong>${favorite.name}</strong>
              <span>${favorite.category}</span>
            </div>
          </div>
          <div class="favorite-profile-rating"><span class="stars">★★★★★</span><strong>${favorite.rating}</strong></div>
          <a class="btn-p sm full" href="contact.html"><i class="bi bi-calendar-check"></i> Book Now</a>
        </div>
      `).join('');
    }

    function renderBookings() {
      if (!bookingList) return;
      if (!DEMO_BOOKINGS.length) {
        bookingList.innerHTML = `
          <div class="profile-empty-state">
            <i class="bi bi-calendar2-x"></i>
            <p>You haven't made any bookings yet. Browse professionals to get started!</p>
          </div>
        `;
        return;
      }
      bookingList.innerHTML = DEMO_BOOKINGS.map(booking => `
        <div class="booking-history-item">
          <div>
            <strong>${booking.service}</strong>
            <span>${booking.professional} · ${booking.date}</span>
          </div>
          <div class="booking-history-meta">
            <span class="booking-status">${booking.status}</span>
            <strong>${booking.price}</strong>
          </div>
        </div>
      `).join('');
    }

    function loadEmailPreferences() {
      const defaults = {
        bookingConfirmations: true,
        serviceReminders: true,
        promotions: true,
        followUps: true
      };
      const preferences = { ...defaults, ...readJsonFromStorage('vp_email_preferences', {}) };
      emailPrefInputs.forEach(input => {
        input.checked = !!preferences[input.dataset.emailPref];
      });
    }

    function saveEmailPreferences(showConfirmation) {
      const preferences = {};
      emailPrefInputs.forEach(input => {
        preferences[input.dataset.emailPref] = input.checked;
      });
      localStorage.setItem('vp_email_preferences', JSON.stringify(preferences));
      if (showConfirmation) showToast('Email preferences saved.', 'success');
    }

    if (emailAddress) {
      emailAddress.addEventListener('input', function () {
        emailAddress.classList.remove('is-invalid');
        if (emailError) emailError.hidden = true;
        updateProfileCompletion();
      });
    }

    [firstName, lastName, phoneNumber, locationCity, bio].forEach(field => {
      if (!field) return;
      field.addEventListener('input', updateProfileCompletion);
    });

    if (bio) {
      bio.addEventListener('input', updateCounter);
      updateCounter();
    }

    if (changePhotoBtn) {
      changePhotoBtn.addEventListener('click', function (event) {
        event.preventDefault();
        showToast('Photo upload is ready for backend wiring.');
      });
    }

    if (saveProfileBtn) {
      saveProfileBtn.addEventListener('click', function (event) {
        event.preventDefault();
        if (!validateEmail()) {
          showToast('Please fix the email address before saving.', 'error');
          return;
        }
        const fullName = ((firstName && firstName.value.trim()) + ' ' + (lastName && lastName.value.trim())).replace(/\s+/g, ' ').trim() || 'Demo User';
        setUserName(fullName);
        if (cardName) cardName.textContent = fullName;
        if (cardEmail) cardEmail.textContent = (emailAddress && emailAddress.value.trim()) || 'demo@verifiedpro.ph';
        if (avatarInitials) avatarInitials.textContent = getInitialsFromName(fullName);
        updateProfileCompletion();
        showToast('Profile changes saved.', 'success');
      });
    }

    if (updatePasswordBtn) {
      updatePasswordBtn.addEventListener('click', function (event) {
        event.preventDefault();
        const values = passwordFields.map(field => field ? field.value.trim() : '');
        passwordFields.forEach(field => field && field.classList.remove('is-invalid'));
        if (values.some(value => !value)) {
          passwordFields.forEach(field => {
            if (field && !field.value.trim()) field.classList.add('is-invalid');
          });
          showToast('Please complete all password fields.', 'error');
          return;
        }
        if (values[1] !== values[2]) {
          if (passwordFields[1]) passwordFields[1].classList.add('is-invalid');
          if (passwordFields[2]) passwordFields[2].classList.add('is-invalid');
          showToast('New passwords do not match.', 'error');
          return;
        }
        passwordFields.forEach(field => {
          if (field) field.value = '';
        });
        showToast('Password updated successfully.', 'success');
      });
    }

    emailPrefInputs.forEach(input => {
      input.addEventListener('change', function () {
        saveEmailPreferences(true);
      });
    });

    if (deleteAccountBtn) {
      deleteAccountBtn.addEventListener('click', function (event) {
        event.preventDefault();
        showDeleteAccountModal();
      });
    }

    const deleteCancel = document.getElementById('vpDeleteCancel');
    const deleteConfirm = document.getElementById('vpDeleteConfirm');
    const deleteBackdrop = document.getElementById('vpDeleteBackdrop');

    if (deleteCancel) deleteCancel.addEventListener('click', closeDeleteAccountModal);
    if (deleteBackdrop) deleteBackdrop.addEventListener('click', closeDeleteAccountModal);
    if (deleteConfirm) {
      deleteConfirm.addEventListener('click', function () {
        const currentEmail = normalizeEmail(sessionStorage.getItem('vp_logged_in_user_email') || (emailAddress && emailAddress.value) || '');
        const users = readStoredUsers().filter(user => normalizeEmail(user.email) !== currentEmail);
        writeStoredUsers(users);
        sessionStorage.removeItem('vp_logged_in');
        sessionStorage.removeItem('vp_logged_in_user_email');
        sessionStorage.removeItem('vp_user_name');
        closeDeleteAccountModal();
        showToast('Your account has been deleted.', 'success');
        window.setTimeout(function () {
          if (window.vpPageTransitionTo) window.vpPageTransitionTo('signup.html', { replace: true });
          else window.location.replace('signup.html');
        }, 700);
      });
    }

    loadEmailPreferences();
    saveEmailPreferences(false);
    renderFavorites();
    renderBookings();
    updateProfileCompletion();
  }

  function createModalElements() {
    // Forgot Password Popup
    const forgotPopup = document.createElement('div');
    forgotPopup.id = 'vpForgotPopup';
    forgotPopup.className = 'vp-forgot-popup';
    forgotPopup.innerHTML = `
      <div class="vp-forgot-header">
        <i class="bi bi-lock-fill"></i>
        <h3>Reset Your Password</h3>
        <button class="vp-forgot-close" aria-label="Close">&times;</button>
      </div>
      <div class="vp-forgot-body">
        <p class="vp-forgot-desc">Enter your registered email address and we'll send you a password reset link.</p>
        <form class="vp-forgot-form" id="vpForgotForm">
          <input type="email" class="vp-forgot-input" id="vpForgotEmail" placeholder="Enter your email address" />
          <div class="vp-forgot-error" id="vpForgotError"></div>
          <button type="submit" class="vp-forgot-btn">Send Reset Link</button>
        </form>
        <div class="vp-forgot-success" id="vpForgotSuccess">
          <div class="vp-forgot-success-ico">
            <i class="bi bi-check-circle-fill"></i>
          </div>
          <div class="vp-forgot-success-text">Reset link sent! Check your inbox.</div>
        </div>
      </div>
    `;
    document.body.appendChild(forgotPopup);

    // Sign Out Modal
    const modalBackdrop = document.createElement('div');
    modalBackdrop.id = 'vpModalBackdrop';
    modalBackdrop.className = 'vp-modal-backdrop';
    document.body.appendChild(modalBackdrop);

    const modal = document.createElement('div');
    modal.id = 'vpSignOutModal';
    modal.className = 'vp-modal';
    modal.innerHTML = `
      <div class="vp-modal-card">
        <div class="vp-modal-ico">
          <i class="bi bi-box-arrow-right"></i>
        </div>
        <h2 class="vp-modal-title">Sign Out?</h2>
        <p class="vp-modal-subtitle">Are you sure you want to sign out of your VerifiedPro account?</p>
        <div class="vp-modal-btns">
          <button class="vp-modal-btn secondary" id="vpModalCancel">Cancel</button>
          <button class="vp-modal-btn primary" id="vpModalConfirm">Yes, Sign Out</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Policy Modal
    const policyOverlay = document.createElement('div');
    policyOverlay.id = 'policyModalOverlay';
    policyOverlay.className = 'policy-modal-overlay';
    policyOverlay.setAttribute('aria-hidden', 'true');
    policyOverlay.innerHTML = `
      <div class="policy-modal" role="dialog" aria-modal="true" aria-labelledby="policyModalTitle">
        <div class="policy-modal-header">
          <h3 id="policyModalTitle">Policy</h3>
          <button class="policy-modal-close" type="button" aria-label="Close policy modal">&times;</button>
        </div>
        <div class="policy-modal-body" id="policyModalBody"></div>
      </div>
    `;
    document.body.appendChild(policyOverlay);

    // Verification Modal
    const verificationOverlay = document.createElement('div');
    verificationOverlay.id = 'verificationModalOverlay';
    verificationOverlay.className = 'verification-modal-overlay';
    verificationOverlay.setAttribute('aria-hidden', 'true');
    verificationOverlay.innerHTML = `
      <div class="verification-modal" role="dialog" aria-modal="true" aria-labelledby="verificationModalTitle">
        <div class="verification-modal-header">
          <h3 id="verificationModalTitle">Verify Your Account</h3>
          <button class="verification-modal-close" type="button" aria-label="Close verification modal">&times;</button>
        </div>
        <div class="verification-modal-body">
          <p>Account verification helps build trust with professionals and unlocks additional features on VerifiedPro.</p>
          <div class="verification-benefits">
            <h4>Verification Benefits:</h4>
            <p><i class="bi bi-check-circle-fill"></i>Increased booking limits</p>
            <p><i class="bi bi-check-circle-fill"></i>Priority support response</p>
            <p><i class="bi bi-check-circle-fill"></i>Trust badge on your profile</p>
            <p><i class="bi bi-check-circle-fill"></i>Access to verified-only professionals</p>
          </div>
          <p><strong>Choose your verification method:</strong></p>
          <div class="verification-options">
            <button class="verify-option-btn" type="button" data-verification-method="email"><i class="bi bi-envelope-check"></i>Email Verification</button>
            <button class="verify-option-btn" type="button" data-verification-method="id"><i class="bi bi-person-badge"></i>ID Verification</button>
            <button class="verify-option-btn" type="button" data-verification-method="phone"><i class="bi bi-phone"></i>Phone Verification</button>
          </div>
          <div class="verification-status" id="verificationStatus" aria-live="polite"></div>
          <div class="verification-note">Note: For demo purposes, clicking any verification button will instantly verify your account.</div>
        </div>
      </div>
    `;
    document.body.appendChild(verificationOverlay);

    // Delete Account Modal
    const deleteBackdrop = document.createElement('div');
    deleteBackdrop.id = 'vpDeleteBackdrop';
    deleteBackdrop.className = 'vp-modal-backdrop';
    document.body.appendChild(deleteBackdrop);

    const deleteModal = document.createElement('div');
    deleteModal.id = 'vpDeleteAccountModal';
    deleteModal.className = 'vp-modal';
    deleteModal.innerHTML = `
      <div class="vp-modal-card">
        <div class="vp-modal-ico danger">
          <i class="bi bi-exclamation-triangle"></i>
        </div>
        <h2 class="vp-modal-title">Delete Account?</h2>
        <p class="vp-modal-subtitle">Are you sure you want to delete your account? This action cannot be undone.</p>
        <div class="vp-modal-btns">
          <button class="vp-modal-btn secondary" id="vpDeleteCancel" type="button">Cancel</button>
          <button class="vp-modal-btn primary danger" id="vpDeleteConfirm" type="button">Yes, Delete Account</button>
        </div>
      </div>
    `;
    document.body.appendChild(deleteModal);
  }

  function setUserName(name) {
    const safeName = (name || 'Demo User').trim() || 'Demo User';
    sessionStorage.setItem('vp_user_name', safeName);
    document.querySelectorAll('[data-vp-user-name]').forEach(el => el.textContent = safeName);
    const initials = (safeName.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2) || 'DU').toUpperCase();
    document.querySelectorAll('[data-vp-user-initials]').forEach(el => el.textContent = initials.length > 1 && el.dataset.vpUserInitialsStyle === 'single' ? initials.charAt(0) : initials);
  }

  function resolveTheme(preference) {
    return preference === 'system' ? (systemThemeQuery.matches ? 'dark' : 'light') : preference;
  }

  function applyThemePreference(preference, persist) {
    const safePreference = ['light', 'dark', 'system'].includes(preference) ? preference : (localStorage.getItem('vp_theme_preference') || 'light');
    const resolvedTheme = resolveTheme(safePreference);
    document.body.setAttribute('data-theme', resolvedTheme);
    document.body.setAttribute('data-theme-preference', safePreference);
    if (persist) localStorage.setItem('vp_theme_preference', safePreference);
    document.querySelectorAll('input[name="theme"]').forEach(input => {
      input.checked = input.value === safePreference;
      const pill = input.closest('.radio-pill');
      if (pill) pill.classList.toggle('is-selected', input.checked);
    });
    return resolvedTheme;
  }

  function toggleMobile(force) {
    if (!mobileMenu || !mobileToggle) return;
    const open = force !== undefined ? force : !mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', open);
    mobileToggle.setAttribute('aria-expanded', String(open));
  }

  function toggleUserMenu(force) {
    if (!userMenu || !userTrigger) return;
    const open = force !== undefined ? force : !userMenu.classList.contains('open');
    userMenu.classList.toggle('open', open);
    userTrigger.setAttribute('aria-expanded', String(open));
  }

  function initTooltips() {
    if (!window.bootstrap || !window.bootstrap.Tooltip) return;
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
      if (!window.bootstrap.Tooltip.getInstance(el)) new window.bootstrap.Tooltip(el);
    });
  }

  const VP_USERS_KEY = 'vp_users';
  const VP_DEMO_EMAIL = 'demo@verifiedpro.ph';
  const VP_DEMO_PASSWORD = 'VerifiedPro2025';
  const VP_DEMO_USER = {
    id: 'user-demo',
    fullName: 'Demo User',
    email: VP_DEMO_EMAIL,
    password: VP_DEMO_PASSWORD,
    role: 'homeowner',
    isVerified: false,
    createdAt: '2026-04-25T10:00:00.000Z'
  };

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function readStoredUsers() {
    try {
      const rawUsers = localStorage.getItem(VP_USERS_KEY);
      if (!rawUsers) return [];
      const parsedUsers = JSON.parse(rawUsers);
      if (Array.isArray(parsedUsers)) return parsedUsers;
      if (parsedUsers && Array.isArray(parsedUsers.vp_users)) return parsedUsers.vp_users;
      return [];
    } catch (error) {
      return [];
    }
  }

  function writeStoredUsers(users) {
    localStorage.setItem(VP_USERS_KEY, JSON.stringify(Array.isArray(users) ? users : []));
  }

  function initializeDefaultUsers() {
    const users = readStoredUsers();
    let changed = false;
    const hasDemoUser = users.some(user => normalizeEmail(user.email) === VP_DEMO_EMAIL);

    if (!hasDemoUser) {
      users.unshift({ ...VP_DEMO_USER });
      changed = true;
    }

    users.forEach(user => {
      if (typeof user.isVerified !== 'boolean') {
        user.isVerified = user.isVerified === 'true';
        changed = true;
      }
    });

    if (changed) writeStoredUsers(users);
    return users;
  }

  function findStoredUserByEmail(email) {
    initializeDefaultUsers();
    const targetEmail = normalizeEmail(email);
    return readStoredUsers().find(user => normalizeEmail(user.email) === targetEmail) || null;
  }

  function getCurrentUserEmail() {
    return normalizeEmail(sessionStorage.getItem('vp_logged_in_user_email') || '');
  }

  function getCurrentStoredUser() {
    const currentEmail = getCurrentUserEmail();
    if (!currentEmail) return null;
    return findStoredUserByEmail(currentEmail);
  }

  function syncVerificationSession() {
    const currentUser = getCurrentStoredUser();
    if (!currentUser) {
      const sessionVerified = sessionStorage.getItem('vp_user_verified') === 'true';
      return sessionVerified;
    }

    const isVerified = currentUser.isVerified === true;
    sessionStorage.setItem('vp_user_verified', isVerified ? 'true' : 'false');
    return isVerified;
  }

  function checkVerificationStatus() {
    return syncVerificationSession();
  }

  function setCurrentUserVerified() {
    const currentEmail = getCurrentUserEmail();
    if (!currentEmail) {
      sessionStorage.setItem('vp_user_verified', 'true');
      return false;
    }

    const users = initializeDefaultUsers();
    const userIndex = users.findIndex(user => normalizeEmail(user.email) === currentEmail);

    if (userIndex >= 0) {
      users[userIndex].isVerified = true;
      writeStoredUsers(users);
    }

    sessionStorage.setItem('vp_user_verified', 'true');
    return userIndex >= 0;
  }

  function updateVerifyButtons() {
    const isVerified = checkVerificationStatus();

    document.querySelectorAll('[data-action="verify-account"]').forEach(button => {
      const icon = button.querySelector('i');
      const label = button.querySelector('.vp-item-left span:last-child') || button.querySelector('span:last-child');

      button.classList.toggle('is-verified', isVerified);
      button.setAttribute('aria-label', isVerified ? 'Verified Account' : 'Verify My Account');

      if (icon) {
        icon.className = 'bi ' + (isVerified ? 'bi-patch-check-fill' : 'bi-shield-check');
      }

      if (label) {
        label.textContent = isVerified ? '✅ Verified Account' : 'Verify My Account';
      }
    });
  }

  function showVerificationModal() {
    if (checkVerificationStatus()) {
      updateVerifyButtons();
      showToast('Your account is already verified. Thank you for being a trusted VerifiedPro member!', 'success');
      return;
    }

    const overlay = document.getElementById('verificationModalOverlay');
    if (!overlay) return;

    const status = document.getElementById('verificationStatus');
    if (status) {
      status.textContent = '';
      status.classList.remove('active');
    }

    document.querySelectorAll('.verify-option-btn').forEach(button => {
      button.disabled = false;
      button.classList.remove('is-processing');
    });

    toggleUserMenu(false);
    toggleMobile(false);
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('verification-modal-open');

    const closeButton = overlay.querySelector('.verification-modal-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closeVerificationModal() {
    const overlay = document.getElementById('verificationModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('verification-modal-open');
  }

  function completeVerification(method, triggerButton) {
    const messages = {
      email: 'Email verified successfully!',
      id: 'ID verification submitted for review. This usually takes 1-2 business days.',
      phone: 'SMS verification code sent to your phone. (Demo: Account verified!)'
    };
    const message = messages[method] || 'Verification completed successfully!';
    const status = document.getElementById('verificationStatus');

    document.querySelectorAll('.verify-option-btn').forEach(button => {
      button.disabled = true;
      button.classList.remove('is-processing');
    });

    if (triggerButton) {
      triggerButton.classList.add('is-processing');
      triggerButton.innerHTML = '<i class="bi bi-hourglass-split"></i> Verifying...';
    }

    if (status) {
      status.textContent = message;
      status.classList.add('active');
    }

    window.setTimeout(() => {
      setCurrentUserVerified();
      updateVerifyButtons();
      closeVerificationModal();
      showToast(message, 'success');
      window.setTimeout(() => {
        showToast('Your account has been verified! Thank you for trusting VerifiedPro.', 'success');
      }, 360);
    }, 650);
  }

  function createUserId() {
    return 'user-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateRegistrationData(data) {
    const values = data || {};
    const fullName = String(values.fullName || '').trim();
    const email = String(values.email || '').trim();
    const password = String(values.password || '');
    const confirmPassword = String(values.confirmPassword || '');
    const role = String(values.role || 'homeowner').trim().toLowerCase();
    const errors = {};

    if (!fullName) errors.fullName = 'Full Name cannot be empty.';
    else if (fullName.length < 2) errors.fullName = 'Full Name must be at least 2 characters.';

    if (!email) errors.email = 'Email Address cannot be empty.';
    else if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
    else if (normalizeEmail(email) === VP_DEMO_EMAIL || findStoredUserByEmail(email)) {
      errors.email = 'An account with this email already exists. Please login instead.';
    }

    if (!password) errors.password = 'Password cannot be empty.';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';

    if (!confirmPassword) errors.confirmPassword = 'Confirm Password cannot be empty.';
    else if (confirmPassword !== password) errors.confirmPassword = 'Confirm Password must match Password exactly.';

    if (!['homeowner', 'professional'].includes(role)) errors.role = 'Please select either Homeowner or Professional.';

    return { isValid: Object.keys(errors).length === 0, errors, values: { fullName, email, password, role } };
  }

  function registerStoredUser(data) {
    const result = validateRegistrationData(data);
    if (!result.isValid) return { success: false, errors: result.errors };

    const users = readStoredUsers();
    const user = {
      id: createUserId(),
      fullName: result.values.fullName,
      email: result.values.email,
      password: result.values.password,
      role: result.values.role,
      isVerified: false,
      createdAt: new Date().toISOString()
    };

    users.push(user);
    writeStoredUsers(users);
    return { success: true, user };
  }

  initializeDefaultUsers();

  function initLoginPage() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const DEMO_EMAIL = 'demo@verifiedpro.ph';
    const DEMO_PASSWORD = 'VerifiedPro2025';
    const rememberKey = 'vp_remembered_email';
    const attemptsKey = 'vp_login_failed_attempts';
    const lockoutKey = 'vp_login_lockout_until';
    const emailInput = document.getElementById('emailInput');
    const passwordInput = document.getElementById('passwordInput');
    const rememberMe = document.getElementById('rememberMe') || document.getElementById('rememberMeCheck');
    const passwordToggle = document.getElementById('passwordToggle') || document.getElementById('togglePassword');
    const loginError = document.getElementById('loginError');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const submitLabel = document.getElementById('loginSubmitLabel');
    const submitIcon = document.getElementById('loginSubmitIcon');
    const strengthBar = document.getElementById('passwordStrengthBar');
    let countdownTimer = null;

    function updatePasswordStrength() {
      if (!passwordInput || !strengthBar) return;

      const value = passwordInput.value || '';
      strengthBar.className = 'password-strength__bar';

      if (!value) return;

      let score = 0;
      if (value.length >= 6) score += 1;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
      if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

      if (score <= 1) strengthBar.classList.add('is-weak');
      else if (score === 2) strengthBar.classList.add('is-fair');
      else strengthBar.classList.add('is-strong');
    }

    function setButtonState(label, iconClass, disabled, extraClass) {
      if (!submitBtn || !submitLabel || !submitIcon) return;
      submitLabel.textContent = label;
      submitIcon.className = 'bi ' + iconClass + ' login-btn-icon';
      submitBtn.disabled = !!disabled;
      submitBtn.classList.remove('is-success', 'is-locked');
      if (extraClass) submitBtn.classList.add(extraClass);
    }

    function showLoginError(message) {
      if (!loginError) return;
      loginError.hidden = false;
      loginError.textContent = message;
    }

    function clearValidation() {
      [emailInput, passwordInput].forEach(field => field && field.classList.remove('is-invalid'));
      if (loginError) loginError.hidden = true;
    }

    function clearLockoutState() {
      sessionStorage.removeItem(lockoutKey);
      sessionStorage.removeItem(attemptsKey);
      if (countdownTimer) {
        window.clearInterval(countdownTimer);
        countdownTimer = null;
      }
      setButtonState('Sign In', 'bi-arrow-right', false, '');
    }

    function startLockout(until) {
      sessionStorage.setItem(lockoutKey, String(until));
      if (countdownTimer) window.clearInterval(countdownTimer);

      function tick() {
        const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
        if (remaining <= 0) {
          clearLockoutState();
          showToast('You can try signing in again now.', 'success');
          return;
        }
        setButtonState('Try again in ' + remaining + 's', 'bi-hourglass-split', true, 'is-locked');
      }

      tick();
      countdownTimer = window.setInterval(tick, 1000);
    }

    function syncLockout() {
      const until = Number(sessionStorage.getItem(lockoutKey) || 0);
      if (until > Date.now()) startLockout(until);
      else clearLockoutState();
    }


    const rememberedEmail = localStorage.getItem(rememberKey);
    if (rememberedEmail && emailInput) {
      emailInput.value = rememberedEmail;
      if (rememberMe) rememberMe.checked = true;
    }

    syncLockout();

    [emailInput, passwordInput].forEach(input => {
      if (!input) return;
      input.addEventListener('input', clearValidation);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          form.requestSubmit();
        }
      });
    });

    if (passwordToggle && passwordInput) {
      passwordToggle.addEventListener('click', function () {
        const visible = passwordInput.type === 'text';
        passwordInput.type = visible ? 'password' : 'text';
        passwordToggle.innerHTML = visible ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
        passwordToggle.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
        passwordInput.focus();
      });
    }

    if (passwordInput) {
      passwordInput.addEventListener('input', updatePasswordStrength);
      updatePasswordStrength();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearValidation();

      if (submitBtn && submitBtn.disabled) return;

      const email = (emailInput && emailInput.value.trim()) || '';
      const password = (passwordInput && passwordInput.value) || '';

      if (!email || !password) {
        if (emailInput && !email) emailInput.classList.add('is-invalid');
        if (passwordInput && !password) passwordInput.classList.add('is-invalid');
        showLoginError('Please enter your email and password.');
        return;
      }

      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        if (rememberMe && rememberMe.checked) localStorage.setItem(rememberKey, email);
        else localStorage.removeItem(rememberKey);

        clearLockoutState();
        const demoUser = findStoredUserByEmail(DEMO_EMAIL) || VP_DEMO_USER;
        sessionStorage.setItem('vp_logged_in', 'true');
        sessionStorage.setItem('vp_logged_in_user_email', DEMO_EMAIL);
        sessionStorage.setItem('vp_user_name', 'Demo User');
        sessionStorage.setItem('vp_user_verified', demoUser.isVerified === true ? 'true' : 'false');
        setButtonState('Success', 'bi-check2', true, 'is-success');
        showToast('Welcome back, Demo User!', 'success');
        window.setTimeout(() => {
          if (window.vpPageTransitionTo) window.vpPageTransitionTo('index.html', { replace: true });
          else window.location.replace('index.html');
        }, 900);
        return;
      }

      const storedUser = findStoredUserByEmail(email);
      if (storedUser && storedUser.password === password) {
        if (rememberMe && rememberMe.checked) localStorage.setItem(rememberKey, email);
        else localStorage.removeItem(rememberKey);

        clearLockoutState();
        const storedName = storedUser.fullName || 'VerifiedPro User';
        sessionStorage.setItem('vp_logged_in', 'true');
        sessionStorage.setItem('vp_logged_in_user_email', storedUser.email || email);
        sessionStorage.setItem('vp_user_name', storedName);
        sessionStorage.setItem('vp_user_verified', storedUser.isVerified === true ? 'true' : 'false');
        setButtonState('Success', 'bi-check2', true, 'is-success');
        showToast('Welcome back, ' + storedName + '!', 'success');
        window.setTimeout(() => {
          if (window.vpPageTransitionTo) window.vpPageTransitionTo('index.html', { replace: true });
          else window.location.replace('index.html');
        }, 900);
        return;
      }

      const failedAttempts = Number(sessionStorage.getItem(attemptsKey) || 0) + 1;
      sessionStorage.setItem(attemptsKey, String(failedAttempts));
      if (emailInput) emailInput.classList.add('is-invalid');
      if (passwordInput) passwordInput.classList.add('is-invalid');

      if (failedAttempts >= 3) {
        showLoginError('Too many failed attempts. Please wait 30 seconds and try again.');
        showToast('Sign-in temporarily locked for 30 seconds.', 'error');
        startLockout(Date.now() + 30000);
        return;
      }

      setButtonState('Sign In', 'bi-arrow-right', false, '');
      const attemptsLeft = 3 - failedAttempts;
      showLoginError('Invalid email or password. ' + attemptsLeft + ' attempt' + (attemptsLeft === 1 ? '' : 's') + ' remaining.');
      showToast('Invalid email or password. Please try again.', 'error');
    });
  }

  applyThemePreference(localStorage.getItem('vp_theme_preference') || 'light', false);

  if (systemThemeQuery.addEventListener) {
    systemThemeQuery.addEventListener('change', function () {
      if ((localStorage.getItem('vp_theme_preference') || 'light') === 'system') {
        applyThemePreference('system', false);
      }
    });
  }


  function initPageTransitions() {
    const transitionDuration = prefersReducedMotion ? 0 : 280;
    const overlay = document.createElement('div');
    let isNavigating = false;

    overlay.className = 'vp-page-transition-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      document.body.classList.add('vp-page-ready');
      document.body.classList.remove('vp-page-leaving');
    });

    function isPlainLeftClick(event) {
      return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    }

    function isInternalUrl(url) {
      return url.origin === window.location.origin;
    }

    function shouldHandleLink(link, event) {
      if (!link || !isPlainLeftClick(event)) return false;
      if (link.hasAttribute('download')) return false;
      const target = (link.getAttribute('target') || '').toLowerCase();
      if (target && target !== '_self') return false;
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('#')) return false;
      if (/^(mailto:|tel:|sms:|javascript:)/i.test(href)) return false;

      let url;
      try {
        url = new URL(link.href, window.location.href);
      } catch (error) {
        return false;
      }

      if (!isInternalUrl(url)) return false;
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return false;
      return true;
    }

    function navigateWithTransition(url, options) {
      const settings = options || {};
      const destination = new URL(url, window.location.href);
      const samePageHash = destination.pathname === window.location.pathname && destination.search === window.location.search && destination.hash;

      if (samePageHash || !isInternalUrl(destination) || isNavigating) {
        if (settings.replace) window.location.replace(destination.href);
        else window.location.href = destination.href;
        return;
      }

      isNavigating = true;
      document.body.classList.remove('vp-page-ready');
      document.body.classList.add('vp-page-leaving');

      window.setTimeout(() => {
        if (settings.replace) window.location.replace(destination.href);
        else window.location.href = destination.href;
      }, transitionDuration);
    }

    document.addEventListener('click', function (event) {
      const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (!shouldHandleLink(link, event)) return;
      event.preventDefault();
      toggleMobile(false);
      toggleUserMenu(false);
      navigateWithTransition(link.href);
    });

    document.addEventListener('submit', function (event) {
      if (event.defaultPrevented) return;
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const action = form.getAttribute('action');
      const method = (form.getAttribute('method') || 'get').toLowerCase();
      if (!action || action === '#' || action.startsWith('#') || method !== 'get') return;

      let destination;
      try {
        destination = new URL(action, window.location.href);
      } catch (error) {
        return;
      }
      if (!isInternalUrl(destination)) return;

      event.preventDefault();
      navigateWithTransition(destination.href);
    });

    window.addEventListener('pageshow', function () {
      isNavigating = false;
      document.body.classList.remove('vp-page-leaving');
      requestAnimationFrame(() => document.body.classList.add('vp-page-ready'));
    });

    window.vpPageTransitionTo = navigateWithTransition;
  }

  window.VerifiedPro = {
    showToast,
    signOut,
    setUserName,
    getUserName: () => sessionStorage.getItem('vp_user_name') || 'Demo User',
    applyThemePreference,
    getThemePreference: () => localStorage.getItem('vp_theme_preference') || 'light',
    getStoredUsers: readStoredUsers,
    findStoredUserByEmail,
    validateRegistrationData,
    registerStoredUser,
    checkVerificationStatus,
    updateVerifyButtons,
    showVerificationModal,
    closeVerificationModal,
    showPolicyModal,
    closePolicyModal
  };

  document.querySelectorAll('[data-vp-user-name]').forEach(el => el.textContent = userName);
  document.querySelectorAll('[data-vp-user-initials]').forEach(el => {
    el.textContent = el.dataset.vpUserInitialsStyle === 'single' ? initials.charAt(0) : initials;
  });

  document.querySelectorAll('[data-page]').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-page') === currentPage);
  });

  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
    if (scrollTopBtn) scrollTopBtn.classList.toggle('show', window.scrollY > 480);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (userTrigger) {
    userTrigger.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      toggleUserMenu();
    });
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', function () {
      toggleMobile();
    });
  }

  document.addEventListener('click', function (event) {
    if (userMenu && !userMenu.contains(event.target)) toggleUserMenu(false);
    if (mobileMenu && mobileToggle && !mobileMenu.contains(event.target) && !mobileToggle.contains(event.target)) toggleMobile(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      toggleUserMenu(false);
      toggleMobile(false);
      closePolicyModal();
      closeDeleteAccountModal();
      closeVerificationModal();
    }
  });

  document.querySelectorAll('[data-action="signout"]').forEach(el => {
    el.addEventListener('click', function (event) {
      event.preventDefault();
      showSignOutModal();
    });
  });

  document.querySelectorAll('[data-action="notifications"]').forEach(el => {
    el.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('You have 3 new notifications.', 'success');
    });
  });

  updateVerifyButtons();

  document.querySelectorAll('[data-action="verify-account"]').forEach(el => {
    el.addEventListener('click', function (event) {
      event.preventDefault();
      if (checkVerificationStatus()) {
        updateVerifyButtons();
        showToast('Your account is already verified. Thank you for being a trusted VerifiedPro member!', 'success');
      } else {
        showVerificationModal();
      }
    });
  });

  document.querySelectorAll('[data-policy]').forEach(link => {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showPolicyModal(link.dataset.policy);
    });
  });

  document.querySelectorAll('a[href="#"]:not([data-action]):not([data-policy]):not([id]):not(.forgot-link)').forEach(link => {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('This action is ready for backend wiring.');
    });
  });

  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(link => {
    link.addEventListener('click', function (event) {
      const hash = link.getAttribute('href');
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      const navOffset = nav ? nav.offsetHeight + 16 : 84;
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      toggleMobile(false);
    });
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  const revealTargets = document.querySelectorAll('[data-r]');
  if (revealTargets.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('on');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  document.querySelectorAll('.btn-p, .btn-s, .btn-w, .btn-gw, .s-btn').forEach(btn => {
    btn.addEventListener('pointerdown', () => btn.classList.add('is-pressed'));
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(evt => {
      btn.addEventListener(evt, () => btn.classList.remove('is-pressed'));
    });
  });

  document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
  });

  // Initialize Modal and Popup Elements
  createModalElements();

  const verificationOverlay = document.getElementById('verificationModalOverlay');
  if (verificationOverlay) {
    verificationOverlay.addEventListener('click', function (event) {
      if (event.target === verificationOverlay || event.target.closest('.verification-modal-close')) closeVerificationModal();
    });
  }

  document.querySelectorAll('[data-verification-method]').forEach(button => {
    button.addEventListener('click', function () {
      completeVerification(button.dataset.verificationMethod, button);
    });
  });

  const policyOverlay = document.getElementById('policyModalOverlay');
  if (policyOverlay) {
    policyOverlay.addEventListener('click', function (event) {
      if (event.target === policyOverlay || event.target.closest('.policy-modal-close')) closePolicyModal();
    });
  }

  initProfilePage();

  // Forgot Password Popup Event Listeners
  document.querySelectorAll('.forgot-link').forEach(link => {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showForgotPasswordPopup();
    });
  });

  const forgotPopup = document.getElementById('vpForgotPopup');
  const forgotForm = document.getElementById('vpForgotForm');
  const forgotEmail = document.getElementById('vpForgotEmail');
  const forgotError = document.getElementById('vpForgotError');
  const forgotSuccess = document.getElementById('vpForgotSuccess');
  const forgotClose = forgotPopup ? forgotPopup.querySelector('.vp-forgot-close') : null;

  if (forgotClose) {
    forgotClose.addEventListener('click', closeForgotPasswordPopup);
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const email = forgotEmail.value.trim();
      const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!email) {
        forgotEmail.classList.add('is-invalid');
        forgotError.textContent = 'Please enter your email address.';
        forgotError.classList.add('show');
        return;
      }

      if (!isValidEmail) {
        forgotEmail.classList.add('is-invalid');
        forgotError.textContent = 'Please enter a valid email address.';
        forgotError.classList.add('show');
        return;
      }

      // Success state
      forgotForm.style.display = 'none';
      forgotSuccess.classList.add('show');

      // Reset after 3 seconds
      window.setTimeout(() => {
        closeForgotPasswordPopup();
        window.setTimeout(() => {
          forgotForm.style.display = 'flex';
          forgotSuccess.classList.remove('show');
          forgotEmail.value = '';
          forgotEmail.classList.remove('is-invalid');
          forgotError.classList.remove('show');
        }, 300);
      }, 2800);
    });

    forgotEmail.addEventListener('input', function () {
      forgotEmail.classList.remove('is-invalid');
      forgotError.classList.remove('show');
    });
  }

  // Sign Out Modal Event Listeners
  const modalBackdrop = document.getElementById('vpModalBackdrop');
  const signOutModal = document.getElementById('vpSignOutModal');
  const modalCancel = document.getElementById('vpModalCancel');
  const modalConfirm = document.getElementById('vpModalConfirm');

  function handleCloseModal() {
    closeSignOutModal();
  }

  if (modalCancel) {
    modalCancel.addEventListener('click', handleCloseModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', handleCloseModal);
  }

  if (modalConfirm) {
    modalConfirm.addEventListener('click', function () {
      signOut();
    });
  }

  // Escape key handling for modal
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (signOutModal && signOutModal.classList.contains('show')) {
        handleCloseModal();
      }
      closePolicyModal();
      closeDeleteAccountModal();
      closeVerificationModal();
    }
  });

  initPageTransitions();
  initTooltips();
  initLoginPage();
})();
