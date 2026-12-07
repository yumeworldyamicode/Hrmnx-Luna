document.addEventListener("DOMContentLoaded", async () => {
  const viewer = document.getElementById("tutorial-viewer");
  const state = document.getElementById("viewer-state");

  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const icon = name => {
    const paths = {
      down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
      up: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
      left: '<path d="M19 12H5m6-6-6 6 6 6"/>',
      right: '<path d="M5 12h14m-6-6 6 6-6 6"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;
  };

  const slug = new URLSearchParams(location.search).get("slug");
  if (!slug) {
    state.textContent = "This tutorial link is missing its slug.";
    return;
  }

  try {
    const { data: tutorial, error } = await supabaseClient
      .from("nemawashi_luna_tutorials")
      .select("id,title,summary,service_slug,slides:nemawashi_luna_slides(*)")
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (error || !tutorial) {
      throw new Error("This tutorial could not be found. It may be unpublished or the link may be incorrect.");
    }

    const slides = [...(tutorial.slides || [])].sort((a, b) => a.sort_order - b.sort_order);
    if (!slides.length) throw new Error("This tutorial has not added any slides yet.");

    const slideMarkup = slides.map((slide, index) => {
      const imageClass = slide.image_position === "left" ? "image-left " : "";
      const emptyClass = slide.image_url ? "" : "no-image";
      const eyebrow = slide.step_number
        ? `<span class="step"><b>${esc(slide.step_number)}</b> ${esc(slide.step_label || "Step")}</span>`
        : `<span class="eyebrow">${String(index + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}</span>`;
      const image = slide.image_url
        ? `<div class="slide-visual"><img src="${esc(slide.image_url)}" alt="${esc(slide.heading || "Tutorial image")}" loading="lazy"></div>`
        : "";
      const nextLabel = index === slides.length - 1 ? "Finish" : "Next";

      return `
        <section class="slide ${imageClass}${emptyClass}" data-theme="${esc(slide.theme || "luna")}" data-index="${index}">
          <div class="slide-inner">
            <div class="slide-copy">
              ${eyebrow}
              <h2>${esc(slide.heading || "Untitled slide")}</h2>
              <p>${esc(slide.body || "")}</p>
            </div>
            ${image}
          </div>
          <div class="slide-footer">
            <span>${esc(tutorial.title)}</span>
            <div class="controls">
              <button type="button" data-prev="${index}" ${index === 0 ? "disabled" : ""}>${icon("left")} Back</button>
              <button type="button" data-next="${index}">${nextLabel} ${icon("right")}</button>
            </div>
          </div>
        </section>`;
    }).join("");

    viewer.innerHTML = `
      <div class="progress"><span id="progress-fill"></span></div>
      <header class="viewer-topbar"><a class="brand" href="/" aria-label="Luna home">luna<span>.</span></a></header>
      <section class="intro" id="slide-start">
        <div class="intro-inner">
          <span class="eyebrow">${esc(tutorial.service_slug || "Hrmnx")} · LUNA TUTORIAL</span>
          <h1>${esc(tutorial.title)}</h1>
          <p>${esc(tutorial.summary || "A step-by-step guide from Hrmnx Luna.")}</p>
          <div class="controls"><button id="begin-tutorial" type="button">Start tutorial ${icon("down")}</button></div>
        </div>
      </section>
      ${slideMarkup}
      <section class="end-card" id="slide-end">
        <div>
          <span class="eyebrow">HRMNX LUNA</span>
          <h2>You’re all set.</h2>
          <p>You've reached the end of this tutorial.</p>
          <div class="controls"><button type="button" id="restart-tutorial">Back to beginning ${icon("up")}</button></div>
          <p class="copyright">2026 Hrmnx Entertainment</p>
        </div>
      </section>`;

    document.title = tutorial.title + " » Luna";
    const sections = [...viewer.querySelectorAll(".intro, .slide, .end-card")];
    const progress = document.getElementById("progress-fill");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        progress.style.width = ((sections.indexOf(entry.target) + 1) / sections.length * 100) + "%";
      });
    }, { threshold: 0.35 });
    sections.forEach(section => observer.observe(section));

    const go = target => target?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });

    document.getElementById("begin-tutorial").addEventListener("click", () => go(viewer.querySelector(".slide")));
    document.getElementById("restart-tutorial").addEventListener("click", () => go(document.getElementById("slide-start")));

    viewer.querySelectorAll("[data-next]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.next);
        go(index === slides.length - 1 ? document.getElementById("slide-end") : viewer.querySelectorAll(".slide")[index + 1]);
      });
    });

    viewer.querySelectorAll("[data-prev]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.prev);
        go(index === 0 ? document.getElementById("slide-start") : viewer.querySelectorAll(".slide")[index - 1]);
      });
    });
  } catch (error) {
    state.textContent = error.message || "Unable to load this tutorial.";
  }
});
