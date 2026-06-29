const contactForm = document.querySelector("#contact-form");
const themeToggle = document.querySelector(".theme-toggle");

const updateThemeToggle = () => {
  if (!themeToggle) {
    return;
  }

  const isDark = document.documentElement.dataset.theme === "dark";
  const label = themeToggle.querySelector(".theme-toggle-label");
  const icon = themeToggle.querySelector(".theme-toggle-icon");

  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  label.textContent = isDark ? "Light" : "Dark";
  icon.textContent = isDark ? "☀" : "◐";
};

if (themeToggle) {
  updateThemeToggle();

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";

    if (nextTheme === "dark") {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }

    try {
      localStorage.setItem("qalculus-theme", nextTheme);
    } catch {
      // The theme still changes for this page when storage is unavailable.
    }

    updateThemeToggle();
  });
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    const fields = new FormData(contactForm);
    const name = String(fields.get("name") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const organisation = String(fields.get("organisation") || "").trim();
    const topic = String(fields.get("topic") || "General inquiry").trim();
    const message = String(fields.get("message") || "").trim();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Organisation: ${organisation || "Not provided"}`,
      `Topic: ${topic}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:paudelg09@gmail.com?subject=${encodeURIComponent(`Qalculus Labs: ${topic}`)}&body=${encodeURIComponent(body)}`;
  });
}
