(() => {
  const slides = [...document.querySelectorAll(".slide")];
  const progressTrack = document.querySelector(".progress-track");
  const progress = document.getElementById("progress-bar");
  const searchForm = document.getElementById("tutorial-search");
  const searchInput = document.getElementById("search-input");
  const cards = [...document.querySelectorAll(".topic-card")];
  const noResults = document.getElementById("no-results");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TRANSITION_MS = reducedMotion.matches ? 1 : 1100;
  const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
  const WHEEL_THRESHOLD = 36;
  const WHEEL_IDLE_MS = 220;
  let activeIndex = 0;
  let transitioning = false;
  let wheelTotal = 0;
  let wheelDirection = 0;
  let wheelGestureTriggered = false;
  let wheelIdleTimer = null;
  let touchStartY = null;

  function setProgress() {
    const percent = slides.length > 1 ? (activeIndex / (slides.length - 1)) * 100 : 100;
    progress.style.width = percent + "%";
    progressTrack.setAttribute("aria-valuenow", String(activeIndex + 1));
  }

  function goToSlide(nextIndex) {
    if (transitioning || nextIndex < 0 || nextIndex >= slides.length || nextIndex === activeIndex) return;
    const previousIndex = activeIndex;
    const previous = slides[previousIndex];
    const next = slides[nextIndex];
    const direction = nextIndex > previousIndex ? 1 : -1;
    const distance = direction > 0 ? 105 : -105;

    transitioning = true;
    activeIndex = nextIndex;
    next.inert = false;
    next.setAttribute("aria-hidden", "false");
    next.style.visibility = "visible";
    next.style.zIndex = "3";
    previous.style.visibility = "visible";
    previous.style.zIndex = "2";
    previous.inert = true;
    previous.setAttribute("aria-hidden", "true");
    setProgress();

    // Animate the actual panels, not just the progress indicator. The incoming
    // panel travels up from below; the outgoing panel travels up and away.
    const incoming = next.animate(
      [{ transform: `translate3d(0, ${distance}%, 0)` }, { transform: "translate3d(0, 0, 0)" }],
      { duration: TRANSITION_MS, easing: EASING, fill: "both" }
    );
    const outgoing = previous.animate(
      [{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(0, ${-distance}%, 0)` }],
      { duration: TRANSITION_MS, easing: EASING, fill: "both" }
    );

    Promise.all([incoming.finished, outgoing.finished]).catch(() => {}).then(() => {
      incoming.cancel();
      outgoing.cancel();
      previous.classList.remove("is-active", "is-before");
      if (direction > 0) previous.classList.add("is-before");
      next.classList.remove("is-before");
      next.classList.add("is-active");
      previous.style.visibility = "";
      previous.style.zIndex = "";
      next.style.visibility = "";
      next.style.zIndex = "";
      transitioning = false;
    });
  }

  function resetWheelGesture() {
    wheelTotal = 0;
    wheelDirection = 0;
    wheelGestureTriggered = false;
    wheelIdleTimer = null;
  }

  function handleWheel(event) {
    if (event.ctrlKey || event.metaKey) return;
    const shell = event.target.closest(".library-shell");
    if (shell && activeIndex === slides.length - 1) {
      const atTop = shell.scrollTop <= 0;
      const atBottom = Math.ceil(shell.scrollTop + shell.clientHeight) >= shell.scrollHeight;
      if ((event.deltaY > 0 && !atBottom) || (event.deltaY < 0 && !atTop)) return;
    }

    event.preventDefault();
    if (Math.abs(event.deltaY) < 1) return;
    const direction = Math.sign(event.deltaY);
    if (wheelDirection && direction !== wheelDirection) {
      wheelTotal = 0;
    }
    wheelDirection = direction;
    wheelTotal += Math.abs(event.deltaY);

    window.clearTimeout(wheelIdleTimer);
    wheelIdleTimer = window.setTimeout(resetWheelGesture, WHEEL_IDLE_MS);

    // Trackpads and mouse wheels can emit many small events. Let the gesture
    // accumulate naturally, then advance only one panel for that gesture.
    if (!transitioning && !wheelGestureTriggered && wheelTotal >= WHEEL_THRESHOLD) {
      wheelGestureTriggered = true;
      goToSlide(activeIndex + direction);
      wheelTotal = 0;
    }
  }

  window.addEventListener("wheel", handleWheel, { passive: false });

  document.querySelectorAll("[data-next-slide]").forEach((button) => {
    button.addEventListener("click", () => goToSlide(activeIndex + 1));
  });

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