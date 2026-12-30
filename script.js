const PUBLISHED_REVIEWS = [];

const PENDING_REVIEWS_KEY = "fluchinfo_pending_reviews";

document.addEventListener("DOMContentLoaded", () => {
    const topPromo = document.getElementById("top-promo");
    const promoClose = document.getElementById("promo-close");
    if (topPromo && promoClose) {
        promoClose.addEventListener("click", () => {
            topPromo.hidden = true;
        });
    }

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

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;

    const closeLightbox = () => {
        if (!lightbox || !lightboxImg) return;
        lightbox.hidden = true;
        lightboxImg.src = "";
    };

    const bindLightbox = (img) => {
        if (!lightbox || !lightboxImg) return;
        img.addEventListener("click", () => {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightbox.hidden = false;
        });
    };

    if (lightbox && lightboxImg) {
        document.querySelectorAll(".zoomable").forEach(bindLightbox);

        if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) closeLightbox();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
        });
    }

    const initCarousel = (carousel) => {
        const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
        const counter = carousel.querySelector(".carousel-counter");
        const prevBtn = carousel.querySelector(".carousel-prev");
        const nextBtn = carousel.querySelector(".carousel-next");

        if (!slides.length) {
            if (counter) counter.textContent = "0 / 0";
            if (prevBtn) prevBtn.disabled = true;
            if (nextBtn) nextBtn.disabled = true;
            return;
        }

        if (prevBtn) prevBtn.disabled = false;
        if (nextBtn) nextBtn.disabled = false;

        let index = slides.findIndex((slide) => slide.classList.contains("is-active"));
        if (index === -1) {
            index = 0;
            slides[0].classList.add("is-active");
        }

        const updateCounter = () => {
            if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
        };

        const showSlide = (nextIndex) => {
            const currentVideo = slides[index].querySelector("video");
            if (currentVideo) currentVideo.pause();

            slides[index].classList.remove("is-active");
            index = (nextIndex + slides.length) % slides.length;
            slides[index].classList.add("is-active");
            updateCounter();
        };

        updateCounter();
        if (prevBtn) prevBtn.onclick = () => showSlide(index - 1);
        if (nextBtn) nextBtn.onclick = () => showSlide(index + 1);
    };

    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
        const prefix = carousel.dataset.autoPrefix;
        if (!prefix) {
            initCarousel(carousel);
            return;
        }

        const ext = carousel.dataset.autoExt || ".png";
        const max = parseInt(carousel.dataset.autoMax || "15", 10);
        const altBase = carousel.dataset.autoAlt || "Photo du projet";
        const stage = carousel.querySelector(".carousel-stage");
        const emptyState = carousel.querySelector(".carousel-empty");
        const foundUrls = [];

        const finalize = () => {
            if (!foundUrls.length || !stage) {
                initCarousel(carousel);
                return;
            }
            if (emptyState) emptyState.remove();
            foundUrls.forEach((url, i) => {
                const slide = document.createElement("div");
                slide.className = "carousel-slide" + (i === 0 ? " is-active" : "");
                const img = document.createElement("img");
                img.src = url;
                img.alt = `${altBase} vue ${i + 1}`;
                img.className = "zoomable";
                img.loading = "lazy";
                bindLightbox(img);
                slide.appendChild(img);
                stage.appendChild(slide);
            });
            initCarousel(carousel);
        };

        const probe = (n) => {
            if (n > max) {
                finalize();
                return;
            }
            const url = `${prefix}${n}${ext}`;
            const tester = new Image();
            tester.onload = () => {
                foundUrls.push(url);
                probe(n + 1);
            };
            tester.onerror = () => finalize();
            tester.src = url;
        };

        probe(1);
    });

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

    const loadPendingReviews = () => {
        try {
            const raw = localStorage.getItem(PENDING_REVIEWS_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const savePendingReviews = (items) => {
        try {
            localStorage.setItem(PENDING_REVIEWS_KEY, JSON.stringify(items));
        } catch {
            return;
        }
    };

    const renderReviews = () => {
        const list = document.getElementById("reviews-list");
        const placeholder = document.getElementById("reviews-placeholder");
        if (!list) return;

        const pending = loadPendingReviews().map((r) => ({ ...r, pending: true }));
        const allReviews = [...PUBLISHED_REVIEWS, ...pending];
        list.innerHTML = "";

        if (placeholder) placeholder.hidden = allReviews.length > 0;

        allReviews.forEach((review) => {
            const card = document.createElement("article");
            card.className = "review-card";

            const top = document.createElement("div");
            top.className = "review-card-top";

            const ratingValue = Math.max(1, Math.min(5, Number(review.note) || 5));
            const stars = document.createElement("span");
            stars.className = "review-stars";
            stars.textContent = "★".repeat(ratingValue) + "☆".repeat(5 - ratingValue);
            top.appendChild(stars);

            if (review.pending) {
                const badge = document.createElement("span");
                badge.className = "badge badge-pending";
                badge.textContent = "En attente de validation";
                top.appendChild(badge);
            }

            const meta = document.createElement("div");
            meta.className = "review-meta";

            const author = document.createElement("span");
            author.className = "review-author";
            author.textContent = review.name || "Anonyme";

            const project = document.createElement("span");
            project.className = "mono-tag";
            project.textContent = review.project || "";

            meta.appendChild(author);
            if (review.project) meta.appendChild(project);

            card.appendChild(top);
            card.appendChild(meta);

            if (review.message) {
                const body = document.createElement("p");
                body.className = "review-text";
                body.textContent = review.message;
                card.appendChild(body);
            }

            list.appendChild(card);
        });
    };

    renderReviews();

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
                    status.textContent = "Message envoyé. Merci pour ton message.";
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

    document.querySelectorAll("[data-review-form]").forEach((form) => {
        const status = form.querySelector(".form-status");
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!submitBtn || !status) return;

            const formData = new FormData(form);
            const entry = {
                name: String(formData.get("name") || "").trim(),
                project: String(formData.get("project") || "").trim(),
                note: Number(formData.get("note") || 5),
                message: String(formData.get("message") || "").trim()
            };

            const originalLabel = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = "Envoi...";
            status.className = "form-status";
            status.textContent = "";

            try {
                const response = await fetch(form.action, {
                    method: "POST",
                    body: formData,
                    headers: { Accept: "application/json" }
                });

                if (response.ok) {
                    const pending = loadPendingReviews();
                    pending.push(entry);
                    savePendingReviews(pending);
                    renderReviews();
                    status.classList.add("is-ok");
                    status.textContent = "Avis envoyé. Il est affiché ci-contre en attendant validation.";
                    form.reset();
                } else {
                    status.classList.add("is-err");
                    status.textContent = "L'envoi a échoué. Réessaie dans un instant.";
                }
            } catch {
                status.classList.add("is-err");
                status.textContent = "Erreur réseau. Réessaie dans un instant.";
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalLabel;
            }
        });
    });
});