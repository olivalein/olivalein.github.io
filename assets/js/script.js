'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollSpy();
  initFilterGroups();
  initCopyEmail();
  initContactForm();
  initObsidianCallouts();
  initCodeCopyButtons();
});

/**
 * Adds subtle elevation to sticky header on scroll.
 */
function initHeaderScroll() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('scrolled', window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/**
 * Accessible mobile navigation drawer.
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const closeBtn = document.querySelector('[data-nav-close]');
  const drawer = document.querySelector('[data-mobile-nav]');
  const backdrop = document.querySelector('[data-nav-backdrop]');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  if (!toggleBtn || !drawer || !backdrop) return;

  const openMenu = () => {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    if (closeBtn) closeBtn.focus();
  };

  const closeMenu = () => {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('open');
    if (isOpen) closeMenu();
    else openMenu();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  backdrop.addEventListener('click', closeMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

/**
 * Highlights active navigation link based on visible homepage section.
 */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('[data-nav-target]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('data-nav-target');
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (!sections.length || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-target') === id;
      link.classList.toggle('active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    {
      rootMargin: '-22% 0px -58% 0px',
      threshold: [0.1, 0.25, 0.5]
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Category filtering for Projects and Blog Archive grids.
 */
function initFilterGroups() {
  const groups = document.querySelectorAll('[data-filter-group]');
  if (!groups.length) return;

  groups.forEach((group) => {
    const groupName = group.getAttribute('data-filter-group');
    const grid = document.querySelector(`[data-filter-grid="${groupName}"]`);
    if (!grid) return;

    const buttons = group.querySelectorAll('[data-filter]');
    const items = grid.querySelectorAll('[data-filter-item]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        items.forEach((item) => {
          const cats = (item.getAttribute('data-categories') || '').split(/\s+/).filter(Boolean);
          const match = selected === 'all' || cats.includes(selected);
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  });
}

/**
 * Copy email to clipboard utility on Contact section.
 */
function initCopyEmail() {
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  if (!copyButtons.length) return;

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        const original = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });
}

/**
 * Contact form AJAX submission via FormSubmit with timeout and graceful error handling.
 */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const submitBtn = form.querySelector('[data-submit-btn]');
  const label = submitBtn ? submitBtn.querySelector('span') : null;
  const statusEl = form.querySelector('[data-form-status]');
  const ajaxEndpoint = form.getAttribute('data-ajax-action');
  const thanksUrl = form.getAttribute('data-thanks-url') || '/thanks.html';
  const fallbackEmail = form.getAttribute('data-fallback-email') || '';

  const resetButton = () => {
    if (label) label.textContent = 'Send Message';
    if (submitBtn) submitBtn.disabled = false;
  };

  const showStatus = (type, message, includeMailto = false) => {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = `form-status ${type}`;
    statusEl.textContent = message;

    if (includeMailto && fallbackEmail) {
      statusEl.appendChild(document.createTextNode(' '));
      const link = document.createElement('a');
      link.href = `mailto:${fallbackEmail}`;
      link.textContent = fallbackEmail;
      statusEl.appendChild(link);
    }
  };

  window.addEventListener('pageshow', resetButton);

  form.addEventListener('submit', async (event) => {
    if (!ajaxEndpoint || !window.fetch) return;

    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (statusEl) {
      statusEl.hidden = true;
      statusEl.textContent = '';
    }

    if (label) label.textContent = 'Sending…';
    if (submitBtn) submitBtn.disabled = true;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const formData = new FormData(form);
      formData.delete('_next');

      const response = await fetch(ajaxEndpoint, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      const succeeded = response.ok && result && (result.success === true || result.success === 'true');

      if (succeeded) {
        showStatus('is-success', 'Message sent successfully. Redirecting…');
        form.reset();
        setTimeout(() => {
          window.location.href = thanksUrl;
        }, 500);
        return;
      }

      const serverMsg = result && result.message
        ? result.message
        : 'FormSubmit could not complete the request. Please try again or email directly:';

      showStatus('is-error', serverMsg, !(result && result.message));
      resetButton();
    } catch (error) {
      clearTimeout(timeoutId);
      const msg = error && error.name === 'AbortError'
        ? 'The request timed out while contacting FormSubmit. Please try again or email directly:'
        : 'Unable to reach FormSubmit right now. Please try again or email directly:';
      showStatus('is-error', msg, true);
      resetButton();
    }
  });
}

/**
 * Converts Obsidian-style blockquotes (>[!Note], >[!Code], etc.) into styled callouts.
 */
function initObsidianCallouts() {
  const blockquotes = document.querySelectorAll('.prose blockquote');
  if (!blockquotes.length) return;

  blockquotes.forEach((bq) => {
    const firstP = bq.querySelector('p');
    if (!firstP) return;

    const match = firstP.textContent.trim().match(/^\[!(\w+)\]/);
    if (!match) return;

    const type = match[1].toLowerCase();
    const wrapper = document.createElement('div');
    wrapper.className = 'callout';
    wrapper.setAttribute('data-type', type);

    const title = document.createElement('div');
    title.className = 'callout-title';
    title.textContent = type.charAt(0).toUpperCase() + type.slice(1);

    firstP.innerHTML = firstP.innerHTML.replace(/^\s*\[!(\w+)\]\s*/, '');
    wrapper.appendChild(title);

    while (bq.firstChild) {
      wrapper.appendChild(bq.firstChild);
    }

    bq.parentNode.replaceChild(wrapper, bq);
  });
}

/**
 * Adds a copy button to fenced code blocks in blog articles.
 */
function initCodeCopyButtons() {
  const codeBlocks = document.querySelectorAll('.prose div.highlighter-rouge, .prose figure.highlight');
  if (!codeBlocks.length) return;

  codeBlocks.forEach((block) => {
    const codeEl = block.querySelector('code');
    if (!codeEl) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code snippet');

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeEl.textContent || '');
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1600);
      } catch {
        btn.textContent = 'Error';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1600);
      }
    });

    block.appendChild(btn);
  });
}
