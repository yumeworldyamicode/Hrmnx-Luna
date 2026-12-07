(() => {
  const slides = [...document.querySelectorAll(".slide")];
  const progress = document.getElementById("progress-bar");
  const searchForm = document.getElementById("tutorial-search");
  const searchInput = document.getElementById("search-input");
  const cards = [...document.querySelectorAll(".topic-card")];
  const noResults = document.getElementById("no-results");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.24 });
  slides.forEach((slide) => observer.observe(slide));

  document.querySelectorAll("[data-next-slide]").forEach((button) => {
    button.addEventListener("click", () => {
      const current = button.closest(".slide");
      const next = current?.nextElementSibling;
      next?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = amount + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const filterTopics = () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const haystack = (card.dataset.search + " " + card.innerText).toLocaleLowerCase();
      const matches = !query || haystack.includes(query);
      card.hidden = !matches;
      if (matches) visible++;
    });
    noResults.hidden = visible !== 0;
  };
  searchForm.addEventListener("submit", (event) => event.preventDefault());
  searchInput.addEventListener("input", filterTopics);

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      searchInput.focus();
      document.getElementById("library").scrollIntoView({ behavior: "smooth" });
    }
    if (event.key === "Escape" && document.activeElement === searchInput) {
      searchInput.value = "";
      filterTopics();
      searchInput.blur();
    }
  });
})();