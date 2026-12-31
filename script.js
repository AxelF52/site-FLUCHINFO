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

    const discoverProjects = [
        {
            href: "#projet-poppy",
            img: "insta/1.png",
            alt: "Décor animé Poppy Playtime",
            tag: "DÉCOR MOTORISÉ · AOÛT 2025",
            title: "Décor animé — Poppy Playtime",
            desc: "Maquette interactive non commerciale : 4 servomoteurs SG90, audio DFPlayer Mini et Arduino Uno."
        },
        {
            href: "#projet-piano",
            img: "IMG/piano.jpg",
            alt: "Electro-Piano automatisé",
            tag: "AUTOMATISME · VENDU",
            title: "Electro-Piano",
            desc: "Piano automatisé jouant des morceaux programmés et transférés depuis un ordinateur."
        },
        {
            href: "#projet-armuno",
            img: "IMG/ARMUNO1.png",
            alt: "Bras robotique ARMUNO",
            tag: "BRAS 4 AXES · JUIN 2026",
            title: "ARMUNO",
            desc: "Bras robotique 4 axes modélisé sous Blender, piloté par Arduino Uno et double joystick."
        },
        {
            href: "#projet-pdu",
            img: "IMG/PUD1.png",
            alt: "Unité de distribution d'énergie PDU",
            tag: "PDU 12 V / 10 A · OCT. 2026",
            title: "PDU — Distribution d'énergie",
            desc: "Boîtier isolant à 6 sorties sécurisé par relais JD1912, MOSFET IRLZ44N et arrêt d'urgence NF."
        }
    ];

    const heroLink = document.getElementById("hero-project-link");
    const heroImg = document.getElementById("hero-project-img");
    const heroTag = document.getElementById("hero-project-tag");
    const heroTitle = document.getElementById("hero-project-title");
    const heroDesc = document.getElementById("hero-project-desc");
    const heroCta = document.getElementById("hero-project-cta");
    const heroShuffle = document.getElementById("hero-shuffle");

    if (heroLink && heroImg && heroTag && heroTitle && heroDesc && heroCta) {
        let currentIdx = -1;

        const renderDiscover = (idx) => {
            const p = discoverProjects[idx];
            heroLink.href = p.href;
            heroCta.href = p.href;
            heroImg.src = p.img;
            heroImg.alt = p.alt;
            heroTag.textContent = p.tag;
            heroTitle.textContent = p.title;
            heroDesc.textContent = p.desc;
            currentIdx = idx;
        };

        const pickRandom = () => {
            let next = Math.floor(Math.random() * discoverProjects.length);
            if (discoverProjects.length > 1 && next === currentIdx) {
                next = (next + 1) % discoverProjects.length;
            }
            renderDiscover(next);
        };

        pickRandom();
        if (heroShuffle) heroShuffle.addEventListener("click", pickRandom);
    }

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

    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
        const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
        const counter = carousel.querySelector(".carousel-counter");
        const prevBtn = carousel.querySelector(".carousel-prev");
        const nextBtn = carousel.querySelector(".carousel-next");

        if (!slides.length) {
            carousel.hidden = true;
            return;
        }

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
        if (prevBtn) prevBtn.addEventListener("click", () => showSlide(index - 1));
        if (nextBtn) nextBtn.addEventListener("click", () => showSlide(index + 1));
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
});