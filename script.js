// Smooth scroll for in-page links
document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const targetId = anchor.getAttribute('href').slice(1);
    if (!targetId) return;
    const el = document.getElementById(targetId) || document.querySelector(`[name="${targetId}"]`);
    if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});

// Add shadow to header on scroll
const header = document.querySelector('.header');
const toggleHeaderShadow = () => {
    if (!header) return;
    if (window.scrollY > 10) {
        header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.35)';
    } else {
        header.style.boxShadow = 'none';
    }
};
toggleHeaderShadow();
window.addEventListener('scroll', toggleHeaderShadow, { passive: true });

// FAQ accordion (only one open at a time)
const faqItems = Array.from(document.querySelectorAll('.faq-item'));
faqItems.forEach((item) => {
    const checkbox = item.querySelector('.faq-checkbox');
    const label = item.querySelector('.faq-question');
    if (!checkbox || !label) return;
    label.addEventListener('click', () => {
        const willOpen = !checkbox.checked;
        faqItems.forEach((other) => {
            const cb = other.querySelector('.faq-checkbox');
            if (cb && cb !== checkbox) cb.checked = false;
        });
        checkbox.checked = willOpen;
    });
});

// Pricing billing switch (monthly/yearly)
const billingSwitch = document.getElementById('billingSwitch');
const billingLabels = document.querySelectorAll('.billing-label');
const priceNodes = document.querySelectorAll('.plan-price .amount');
let yearly = false;
const formatPrice = (num) => {
    try {
        return Number(num).toLocaleString(undefined, { maximumFractionDigits: 0 });
    } catch {
        return num;
    }
};
const updatePrices = () => {
    priceNodes.forEach((node) => {
        const monthly = node.getAttribute('data-price-monthly');
        const annual = node.getAttribute('data-price-yearly');
        node.textContent = formatPrice(yearly ? annual : monthly);
        const perNode = node.parentElement?.querySelector('.per');
        if (perNode) perNode.textContent = yearly ? '/year' : '/month';
    });
    billingLabels.forEach((lbl) => {
        const isActive = lbl.getAttribute('data-billing') === (yearly ? 'yearly' : 'monthly');
        lbl.classList.toggle('active', isActive);
    });
    if (billingSwitch) billingSwitch.setAttribute('aria-pressed', String(yearly));
};
if (billingSwitch) {
    billingSwitch.addEventListener('click', () => {
        yearly = !yearly;
        updatePrices();
    });
}
updatePrices();

// Watch Demo modal
const demoBtn = document.querySelector('[data-watch-demo]');
const modal = document.getElementById('videoModal');
const modalVideo = document.getElementById('modalVideo');
const openModal = () => {
    if (!modal || !modalVideo) return;
    modal.classList.add('show');
    const src = modalVideo.getAttribute('data-video-src');
    if (src && !modalVideo.querySelector('iframe')) {
        const iframe = document.createElement('iframe');
        iframe.src = src;
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        modalVideo.appendChild(iframe);
    }
    document.body.style.overflow = 'hidden';
    modal.setAttribute('aria-hidden', 'false');
};
const closeModal = () => {
    if (!modal || !modalVideo) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // stop video
    const iframe = modalVideo.querySelector('iframe');
    if (iframe) iframe.remove();
};
if (demoBtn) {
    demoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
    });
}
document.addEventListener('click', (e) => {
    if (e.target.matches('[data-modal-close]')) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Animate counters when visible
const counterEls = document.querySelectorAll('.result-metric');
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const targetText = el.textContent || '';
        const numeric = parseInt(targetText.replace(/[^0-9]/g, ''), 10);
        if (!Number.isFinite(numeric) || el.getAttribute('data-counted') === 'true') return;
        el.setAttribute('data-counted', 'true');
        const duration = 1200;
        const start = performance.now();
        const format = (v) => targetText.includes('%') ? `${v}%` : targetText.includes('K') ? `${v}K+` : `${v}`;
        const endVal = numeric;
        const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const ease = 1 - Math.pow(1 - t, 3);
            const val = Math.round(endVal * ease);
            el.textContent = format(val);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}, { threshold: 0.4 });
counterEls.forEach((el) => observer.observe(el));

// Scroll reveal for cards
const revealEls = document.querySelectorAll('.tool-card, .result-card, .pricing-card, .testimonial-card');
revealEls.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(12px)';
});
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.transition = 'opacity 600ms ease, transform 600ms ease';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        revealObserver.unobserve(el);
    });
}, { threshold: 0.2 });
revealEls.forEach((el) => revealObserver.observe(el));

// Keyboard focus visible for buttons
document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        document.documentElement.classList.add('focus-outline');
    }
});
document.addEventListener('mousedown', () => {
    document.documentElement.classList.remove('focus-outline');
});

