(() => {
  const slides = [...document.querySelectorAll(".slide")];
  const progressTrack = document.querySelector(".progress-track");
  const progress = document.getElementById("progress-bar");
  const searchForm = document.getElementById("tutorial-search");
  const searchInput = document.getElementById("search-input");
  const cards = [...document.querySelectorAll(".topic-card")];
  const noResults = document.getElementById("no-results");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TRANSITION_MS = reducedMotion.matches ? 40 : 950;
  let activeIndex = 0;
  let transitioning = false;
  let transitionTimer = null;
  let touchStartY = null;

  function setProgress() {
    const value = activeIndex + 1;
    const percent = slides.length > 1 ? (activeIndex / (slides.length - 1)) * 100 : 100;
    progress.style.width = percent + "%";
    progressTrack.setAttribute("aria-valuenow", String(value));
  }

  function goToSlide(nextIndex) {
    if (transitioning || nextIndex < 0 || nextIndex >= slides.length || nextIndex === activeIndex) return;
    transitioning = true;
    const previousIndex = activeIndex;
    const previous = slides[previousIndex];
    const next = slides[nextIndex];

    next.inert = false;
    next.setAttribute("aria-hidden", "false");
    next.classList.remove("is-before");
    next.classList.add("is-active");

    previous.classList.remove("is-active");
    previous.classList.toggle("is-before", nextIndex > previousIndex);
    previous.setAttribute("aria-hidden", "true");
    previous.inert = true;

    activeIndex = nextIndex;
    setProgress();

    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      transitioning = false;
    }, TRANSITION_MS);
  }

  // One deliberate wheel gesture advances exactly one slide. Further wheel
  // events are ignored until the current presentation transition has finished.
  window.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.metaKey) return;
    if (event.target.closest(".library-shell") && slides[activeIndex].id === "library") {
      const shell = event.target.closest(".library-shell");
      const atTop = shell.scrollTop <= 0;
      const atBottom = Math.ceil(shell.scrollTop + shell.clientHeight) >= shell.scrollHeight;
      if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) return;
    }
    event.preventDefault();
    if (Math.abs(event.deltaY) < 8) return;
    goToSlide(activeIndex + (event.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  document.querySelectorAll("[data-next-slide]").forEach((button) => {
    button.addEventListener("click", () => goToSlide(activeIndex + 1));
  });

  // Touch gestures use the same one-slide-at-a-time navigation.
  window.addEventListener("touchstart", (event) => {
    if (event.touches.length === 1) touchStartY = event.touches[0].clientY;
  }, { passive: true });
  window.addEventListener("touchend", (event) => {
    if (touchStartY === null || !event.changedTouches.length) return;
    const delta = touchStartY - event.changedTouches[0].clientY;
    touchStartY = null;
    if (Math.abs(delta) < 45) return;
    const shell = document.querySelector("#library .library-shell");
    if (activeIndex === slides.length - 1 && shell && shell.scrollHeight > shell.clientHeight) {
      const atTop = shell.scrollTop <= 0;
      const atBottom = Math.ceil(shell.scrollTop + shell.clientHeight) >= shell.scrollHeight;
      if ((delta < 0 && !atTop) || (delta > 0 && !atBottom)) return;
    }
    goToSlide(activeIndex + (delta > 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener("keydown", (event) => {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      if (event.key === "Escape" && document.activeElement === searchInput) {
        searchInput.value = "";
        filterTopics();
        searchInput.blur();
      }
      return;
    }
    if (["ArrowDown", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (["ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault();
      goToSlide(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goToSlide(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goToSlide(slides.length - 1);
    } else if (event.key === "/" && searchInput) {
      event.preventDefault();
      goToSlide(slides.length - 1);
      window.setTimeout(() => searchInput.focus(), TRANSITION_MS);
    }
  });

  function filterTopics() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const haystack = (card.dataset.search + " " + card.innerText).toLocaleLowerCase();
      const matches = !query || haystack.includes(query);
      card.hidden = !matches;
      if (matches) visible++;
    });
    noResults.hidden = visible !== 0;
  }
  searchForm.addEventListener("submit", (event) => event.preventDefault());
  searchInput.addEventListener("input", filterTopics);

  setProgress();
})();