(function(){
  'use strict';

  const doc = document;
  const body = doc.body;

  // Theme persistence
  const THEME_KEY = 'novasaas.theme';
  const themeToggle = doc.getElementById('themeToggle');
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'light') body.classList.add('light');

  function toggleTheme(){
    body.classList.toggle('light');
    localStorage.setItem(THEME_KEY, body.classList.contains('light') ? 'light' : 'dark');
    window.novaTrack && window.novaTrack('theme_toggled', { theme: body.classList.contains('light') ? 'light' : 'dark' });
  }
  themeToggle && themeToggle.addEventListener('click', toggleTheme);

  // Mobile nav
  const navToggle = doc.querySelector('.nav-toggle');
  const nav = doc.getElementById('primary-nav');
  navToggle && navToggle.addEventListener('click', function(){
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  // Smooth scroll (for same-page links)
  doc.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    anchor.addEventListener('click', function(e){
      const id = anchor.getAttribute('href');
      if (id.length > 1){
        const el = doc.querySelector(id);
        if (el){
          e.preventDefault();
          el.scrollIntoView({ behavior:'smooth' });
          nav && nav.classList.remove('open');
          navToggle && navToggle.setAttribute('aria-expanded','false');
        }
      }
    });
  });

  // Hero signup form
  const signupForm = doc.getElementById('signupForm');
  const emailInput = doc.getElementById('email');
  const emailHint = doc.getElementById('emailHint');
  function isValidEmail(value){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).toLowerCase());
  }
  signupForm && signupForm.addEventListener('submit', function(e){
    e.preventDefault();
    const email = emailInput.value.trim();
    if (!isValidEmail(email)){
      emailInput.focus();
      emailHint.textContent = 'Please enter a valid email';
      emailHint.style.color = 'var(--danger)';
      return;
    }
    emailHint.textContent = 'Thanks! Check your inbox for confirmation.';
    emailHint.style.color = 'var(--success)';
    window.novaTrack && window.novaTrack('trial_signup', { email: email });
    signupForm.reset();
  });

  // Pricing toggle
  const billingSwitch = doc.getElementById('billingSwitch');
  function updatePrices(isAnnual){
    doc.querySelectorAll('.price').forEach(function(node){
      const monthly = node.getAttribute('data-monthly');
      const annual = node.getAttribute('data-annual');
      const amount = node.querySelector('.amount');
      const period = node.querySelector('.period');
      if (!amount) return;
      amount.textContent = (isAnnual ? annual : monthly).replace('/mo','');
      if (period) period.textContent = isAnnual ? '/mo (billed yearly)' : '/mo';
    });
  }
  billingSwitch && billingSwitch.addEventListener('change', function(e){
    updatePrices(!!e.target.checked);
    window.novaTrack && window.novaTrack('billing_toggle', { annual: !!e.target.checked });
  });

  // Testimonials carousel
  const track = doc.getElementById('carouselTrack');
  const prevBtn = doc.querySelector('.carousel .prev');
  const nextBtn = doc.querySelector('.carousel .next');
  let index = 0;
  function goto(i){
    const slides = Array.from(track.children);
    index = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-index * 100) + '%)';
  }
  prevBtn && prevBtn.addEventListener('click', function(){ goto(index - 1); });
  nextBtn && nextBtn.addEventListener('click', function(){ goto(index + 1); });
  let auto = setInterval(function(){ goto(index + 1); }, 5000);
  track && track.addEventListener('pointerenter', function(){ clearInterval(auto); });
  track && track.addEventListener('pointerleave', function(){ auto = setInterval(function(){ goto(index + 1); }, 5000); });

  // FAQ enhancement: close others when one opens
  const acc = doc.getElementById('faqAccordion');
  acc && acc.querySelectorAll('details').forEach(function(d){
    d.addEventListener('toggle', function(){
      if (d.open){
        acc.querySelectorAll('details').forEach(function(other){ if (other !== d) other.open = false; });
      }
    });
  });

  // Contact form
  const contactForm = doc.getElementById('contactForm');
  const contactMsg = doc.getElementById('contactMsg');
  contactForm && contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const data = new FormData(contactForm);
    const payload = Object.fromEntries(data.entries());
    // Basic validation
    if (!payload.name || !isValidEmail(payload.workEmail) || !payload.company || !payload.message){
      contactMsg.textContent = 'Please fill in all fields with valid information.';
      contactMsg.style.color = 'var(--danger)';
      return;
    }
    contactMsg.textContent = 'Thanks! We will reach out within 1 business day.';
    contactMsg.style.color = 'var(--success)';
    window.novaTrack && window.novaTrack('contact_request', payload);
    contactForm.reset();
  });

  // Newsletter
  const newsletterForm = doc.getElementById('newsletterForm');
  const newsletterEmail = doc.getElementById('newsletterEmail');
  const newsletterMsg = doc.getElementById('newsletterMsg');
  newsletterForm && newsletterForm.addEventListener('submit', function(e){
    e.preventDefault();
    const email = newsletterEmail.value.trim();
    if (!isValidEmail(email)){
      newsletterMsg.textContent = 'Enter a valid email to subscribe.';
      newsletterMsg.style.color = 'var(--danger)';
      return;
    }
    newsletterMsg.textContent = 'Subscribed! Welcome to the list.';
    newsletterMsg.style.color = 'var(--success)';
    window.novaTrack && window.novaTrack('newsletter_subscribe', { email: email });
    newsletterForm.reset();
  });

  // Footer year
  const year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();


