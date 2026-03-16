const CONTACT_CONFIG = {
  phoneDisplay: "508 358 644",
  phoneRaw: "+48508358644",
  email: "pietrbar@gazeta.pl"
};

const PRICE_TABLE = {
  kuchnia: {
    small: [12000, 18000],
    medium: [19000, 32000],
    large: [33000, 56000]
  },
  szafa: {
    small: [4500, 8500],
    medium: [9000, 16000],
    large: [16500, 29000]
  },
  zabudowa: {
    small: [5000, 9000],
    medium: [9500, 17000],
    large: [17500, 31000]
  },
  schody: {
    small: [13000, 19000],
    medium: [19500, 32000],
    large: [32500, 52000]
  },
  renowacja: {
    small: [3000, 6500],
    medium: [7000, 12000],
    large: [12500, 24000]
  }
};

const DEADLINE_MULTIPLIER = {
  fast: 1.15,
  standard: 1,
  flex: 0.95
};

function formatCurrency(value) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    maximumFractionDigits: 0
  }).format(value);
}

function bindContactData() {
  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    el.setAttribute("href", `tel:${CONTACT_CONFIG.phoneRaw}`);
  });

  document.querySelectorAll("[data-phone-text]").forEach((el) => {
    el.textContent = CONTACT_CONFIG.phoneDisplay;
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.setAttribute("href", `mailto:${CONTACT_CONFIG.email}`);
  });

  document.querySelectorAll("[data-email-text]").forEach((el) => {
    el.textContent = CONTACT_CONFIG.email;
  });
}

function initMenu() {
  const menuBtn = document.querySelector("#menu-toggle");
  const nav = document.querySelector("#site-nav");
  if (!menuBtn || !nav) return;

  menuBtn.addEventListener("click", () => {
    const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!isExpanded));
    nav.classList.toggle("is-open", !isExpanded);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuBtn.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    });
  });
}

function initReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => io.observe(item));
}

function initCounterAnimation() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = Number(entry.target.getAttribute("data-counter")) || 0;
        const duration = 1000;
        const start = performance.now();

        function animate(now) {
          const progress = Math.min((now - start) / duration, 1);
          const value = Math.floor(progress * target);
          entry.target.textContent = `${value}${target === 100 ? "%" : target === 5 ? ".0" : ""}`;
          if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

function initEstimator() {
  const form = document.querySelector("#quick-estimator");
  const result = document.querySelector("#estimate-result");
  if (!form || !result) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const service = formData.get("service");
    const size = formData.get("size");
    const deadline = formData.get("deadline");

    const baseRange = PRICE_TABLE[service]?.[size];
    const multiplier = DEADLINE_MULTIPLIER[deadline] ?? 1;

    if (!baseRange) {
      result.textContent = "Nie udało się obliczyć wyceny. Wybierz inne parametry.";
      return;
    }

    const min = Math.round(baseRange[0] * multiplier);
    const max = Math.round(baseRange[1] * multiplier);

    result.textContent = `Orientacyjnie: ${formatCurrency(min)} - ${formatCurrency(max)} (dokładna kwota po pomiarze).`;
  });
}

function initTestimonials() {
  const slides = Array.from(document.querySelectorAll(".testimonial"));
  if (!slides.length) return;

  const prevBtn = document.querySelector("#prev-testimonial");
  const nextBtn = document.querySelector("#next-testimonial");
  let activeIndex = 0;
  let intervalId;

  const update = () => {
    slides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === activeIndex);
    });
  };

  const next = () => {
    activeIndex = (activeIndex + 1) % slides.length;
    update();
  };

  const prev = () => {
    activeIndex = (activeIndex - 1 + slides.length) % slides.length;
    update();
  };

  if (nextBtn) nextBtn.addEventListener("click", next);
  if (prevBtn) prevBtn.addEventListener("click", prev);

  intervalId = setInterval(next, 6500);

  const slider = document.querySelector("#testimonial-slider");
  if (slider) {
    slider.addEventListener("mouseenter", () => clearInterval(intervalId));
    slider.addEventListener("mouseleave", () => {
      clearInterval(intervalId);
      intervalId = setInterval(next, 6500);
    });
  }
}

function initFAQ() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const button = item.querySelector(".faq-question");
    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      items.forEach((other) => other.classList.remove("is-open"));
      if (!isOpen) item.classList.add("is-open");
    });
  });
}

function initLeadForm() {
  const form = document.querySelector("#lead-form");
  const status = document.querySelector("#form-status");
  if (!form || !status) return;

  const localStorageKey = "pan-piotr-lead-draft";
  const savedDraft = localStorage.getItem(localStorageKey);
  if (savedDraft) {
    try {
      const parsed = JSON.parse(savedDraft);
      Object.entries(parsed).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (!field || field.type === "checkbox") return;
        field.value = value;
      });
    } catch (error) {
      localStorage.removeItem(localStorageKey);
    }
  }

  form.addEventListener("input", () => {
    const draft = {};
    ["fullname", "phone", "email", "leadService", "date", "message"].forEach((fieldName) => {
      const field = form.elements.namedItem(fieldName);
      if (field) draft[fieldName] = field.value;
    });
    localStorage.setItem(localStorageKey, JSON.stringify(draft));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = "Uzupełnij wymagane pola, aby wysłać zapytanie.";
      return;
    }

    const formData = new FormData(form);
    const subject = encodeURIComponent(`Nowe zapytanie - ${formData.get("leadService") || "stolarstwo"}`);
    const body = encodeURIComponent(
      [
        "Dzień dobry,",
        "",
        "proszę o wycenę realizacji:",
        `- Imię i nazwisko: ${formData.get("fullname")}`,
        `- Telefon: ${formData.get("phone")}`,
        `- E-mail: ${formData.get("email")}`,
        `- Usługa: ${formData.get("leadService")}`,
        `- Preferowany termin konsultacji: ${formData.get("date") || "do ustalenia"}`,
        `- Opis: ${formData.get("message")}`,
        "",
        "Pozdrawiam."
      ].join("\n")
    );

    status.textContent = "Gotowe. Otwieram wiadomość e-mail z uzupełnionymi danymi.";
    window.location.href = `mailto:${CONTACT_CONFIG.email}?subject=${subject}&body=${body}`;
  });
}

function initStickyCta() {
  const sticky = document.querySelector("#sticky-cta");
  if (!sticky) return;

  const toggleVisibility = () => {
    sticky.classList.toggle("is-visible", window.scrollY > 520);
  };

  toggleVisibility();
  window.addEventListener("scroll", toggleVisibility, { passive: true });
}

function init() {
  bindContactData();
  initMenu();
  initReveal();
  initCounterAnimation();
  initEstimator();
  initTestimonials();
  initFAQ();
  initLeadForm();
  initStickyCta();
}

init();
