document.addEventListener("DOMContentLoaded", () => {
    const navToggle = document.querySelector(".nav-toggle");
    const siteNav = document.querySelector(".site-nav");

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = siteNav.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        siteNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                siteNav.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
        const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
        const counter = carousel.querySelector(".carousel-counter");
        const prevBtn = carousel.querySelector(".carousel-prev");
        const nextBtn = carousel.querySelector(".carousel-next");

        if (!slides.length) return;

        let index = slides.findIndex((slide) => slide.classList.contains("is-active"));
        if (index === -1) index = 0;

        const showSlide = (nextIndex) => {
            const currentVideo = slides[index].querySelector("video");
            if (currentVideo) currentVideo.pause();

            slides[index].classList.remove("is-active");
            index = (nextIndex + slides.length) % slides.length;
            slides[index].classList.add("is-active");

            if (counter) {
                counter.textContent = `${index + 1} / ${slides.length}`;
            }
        };

        if (prevBtn) prevBtn.addEventListener("click", () => showSlide(index - 1));
        if (nextBtn) nextBtn.addEventListener("click", () => showSlide(index + 1));
    });

    document.querySelectorAll(".mini-card").forEach((card) => {
        const mainImg = card.querySelector(".mini-main-img");
        const buttons = Array.from(card.querySelectorAll("[data-preview]"));
        if (!mainImg || !buttons.length) return;

        buttons.forEach((btn) => {
            btn.addEventListener("click", () => {
                mainImg.src = btn.dataset.preview;
                buttons.forEach((b) => b.classList.remove("is-active"));
                btn.classList.add("is-active");
            });
        });
    });

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;

    const closeLightbox = () => {
        if (!lightbox || !lightboxImg) return;
        lightbox.hidden = true;
        lightboxImg.src = "";
    };

    if (lightbox && lightboxImg) {
        document.querySelectorAll(".zoomable").forEach((img) => {
            img.addEventListener("click", () => {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightbox.hidden = false;
            });
        });

        if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) closeLightbox();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
        });
    }

    document.querySelectorAll("[data-subject]").forEach((trigger) => {
        trigger.addEventListener("click", () => {
            const subjectInput = document.getElementById("contact-subject");
            const messageInput = document.getElementById("contact-message");
            if (subjectInput) subjectInput.value = trigger.dataset.subject;
            if (messageInput) setTimeout(() => messageInput.focus(), 450);
        });
    });

    document.querySelectorAll("[data-copy]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const text = btn.dataset.copy;
            const original = btn.textContent;
            try {
                await navigator.clipboard.writeText(text);
                btn.textContent = "Copié";
            } catch {
                btn.textContent = "Indisponible";
            }
            setTimeout(() => {
                btn.textContent = original;
            }, 1800);
        });
    });

    document.querySelectorAll("[data-async-form]").forEach((form) => {
        const status = form.querySelector(".form-status");
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!submitBtn || !status) return;

            const originalLabel = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = "Envoi...";
            status.className = "form-status";
            status.textContent = "";

            try {
                const response = await fetch(form.action, {
                    method: "POST",
                    body: new FormData(form),
                    headers: { Accept: "application/json" }
                });

                if (response.ok) {
                    status.classList.add("is-ok");
                    status.textContent = "Message envoyé. Merci pour ton retour.";
                    form.reset();
                } else {
                    status.classList.add("is-err");
                    status.textContent = "L'envoi a échoué. Tu peux écrire directement par e-mail.";
                }
            } catch {
                status.classList.add("is-err");
                status.textContent = "Erreur réseau. Réessaie ou écris directement par e-mail.";
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalLabel;
            }
        });
    });
});