// Light or dark. The page follows the system until the visitor picks one with
// the button in the header; picking the system's own goes back to following
// it. The head of each page sets `data-theme` before anything draws, so
// there's no flash of the other one; this keeps it, and the screenshots,
// in step.

const root = document.documentElement;
const storageKey = "karoto-theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function storedTheme() {
  try {
    const theme = localStorage.getItem(storageKey);
    return theme === "light" || theme === "dark" ? theme : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  return systemDark.matches ? "dark" : "light";
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  // Each screenshot's dark version is a <source> that, without this script,
  // follows the system. Here it follows the page instead.
  document.querySelectorAll("source[data-dark]").forEach((source) => {
    source.media = theme === "dark" ? "all" : "not all";
  });
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#000000" : "#f2f2f7");
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  });
  window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

applyTheme(storedTheme() ?? systemTheme());

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      if (next === systemTheme()) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // Private browsing, say: this page still switches.
    }
    applyTheme(next);
  });
});

// The system switching — at sunset, say — unless the visitor picked one.
systemDark.addEventListener("change", () => {
  if (!storedTheme()) applyTheme(systemTheme());
});
