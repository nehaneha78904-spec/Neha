/* ============================================================
   Royal Thread – Interactive Behaviours
   ES6 · Intersection Observer · Canvas Particles
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. STICKY NAVBAR + ACTIVE SECTION HIGHLIGHT
     ---------------------------------------------------------- */
  const navbar     = document.getElementById('navbar');
  const navLinks   = document.querySelectorAll('.nav-link');
  const sections   = document.querySelectorAll('section[id]');

  // Adds a background to the navbar after scrolling past the hero
  const handleNavScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // Highlights the current section's nav link
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((sec) => sectionObserver.observe(sec));

  /* ----------------------------------------------------------
     2. MOBILE MENU TOGGLE
     ---------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  // Close mobile menu when a link is tapped
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });

  /* ----------------------------------------------------------
     3. SCROLL-REVEAL (Intersection Observer)
     ---------------------------------------------------------- */
  const revealElements = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .reveal-scale'
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target); // fire only once
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* ----------------------------------------------------------
     4. COUNTER ANIMATION (About section stats)
     ---------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsCounted  = false;

  const animateCounters = () => {
    statNumbers.forEach((num) => {
      const target   = +num.getAttribute('data-target');
      const duration = 2000; // ms
      const start    = performance.now();

      const step = (now) => {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo for a snappy finish
        const ease = 1 - Math.pow(1 - progress, 4);
        num.textContent = Math.round(ease * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !statsCounted) {
          statsCounted = true;
          animateCounters();
        }
      });
    },
    { threshold: 0.4 }
  );

  const aboutSection = document.getElementById('about');
  if (aboutSection) statsObserver.observe(aboutSection);

  /* ----------------------------------------------------------
     5. ACCESSORIES HORIZONTAL SLIDER
     ---------------------------------------------------------- */
  const slider   = document.getElementById('accessories-slider');
  const prevBtn  = document.getElementById('slider-prev');
  const nextBtn  = document.getElementById('slider-next');

  if (slider && prevBtn && nextBtn) {
    const scrollAmount = 340; // px per click

    nextBtn.addEventListener('click', () => {
      slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
    prevBtn.addEventListener('click', () => {
      slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------
     6. BUTTON RIPPLE EFFECT
     ---------------------------------------------------------- */
  document.querySelectorAll('.btn-primary').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      // Remove any existing ripple
      const oldRipple = this.querySelector('.ripple');
      if (oldRipple) oldRipple.remove();

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');

      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width  = ripple.style.height = `${size}px`;
      ripple.style.left   = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top    = `${e.clientY - rect.top  - size / 2}px`;

      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  /* ----------------------------------------------------------
     7. CONTACT FORM (basic handler)
     ---------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Quick visual feedback
      const btn = contactForm.querySelector('.btn-primary');
      const origHTML = btn.innerHTML;
      btn.innerHTML = '✓ Sent!';
      btn.style.pointerEvents = 'none';

      setTimeout(() => {
        btn.innerHTML = origHTML;
        btn.style.pointerEvents = '';
        contactForm.reset();
      }, 2200);
    });
  }

  /* ----------------------------------------------------------
     8. HERO PARTICLE CANVAS
     Floating luminous particles for the hero background.
     ---------------------------------------------------------- */
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }

      reset() {
        this.x       = Math.random() * canvas.width;
        this.y       = Math.random() * canvas.height;
        this.size    = Math.random() * 3 + 1;
        this.speedX  = (Math.random() - 0.5) * 0.5;
        this.speedY  = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.15;
        // Royal-blue / gold hue mix
        this.hue     = Math.random() > 0.75 ? 42 : 225 + Math.random() * 15;
        this.sat     = this.hue < 100 ? '65%' : '55%';
        this.light   = this.hue < 100 ? '55%' : '65%';
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, ${this.sat}, ${this.light}, ${this.opacity})`;
        ctx.fill();
      }
    }

    // Create particles proportional to canvas size (but capped)
    const initParticles = () => {
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 8000), 120);
      particles = Array.from({ length: count }, () => new Particle());
    };
    initParticles();
    window.addEventListener('resize', initParticles);

    // Draw connecting lines between nearby particles
    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x;
          const dy   = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(201, 169, 78, ${0.08 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });
      drawLines();
      animationId = requestAnimationFrame(animate);
    };
    animate();

    // Pause animation when hero is not visible (performance)
    const heroEl = document.getElementById('hero');
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!animationId) animationId = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(heroEl);
  }

  /* ----------------------------------------------------------
     9. PARALLAX ON SCROLL (subtle)
     ---------------------------------------------------------- */
  const parallaxElements = document.querySelectorAll('.parallax-bg');
  if (parallaxElements.length) {
    window.addEventListener(
      'scroll',
      () => {
        const scrollY = window.scrollY;
        parallaxElements.forEach((el) => {
          const speed = el.dataset.speed || 0.3;
          el.style.transform = `translateY(${scrollY * speed}px)`;
        });
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------
     10. SMOOTH SCROLL FOR ALL ANCHOR LINKS
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});
