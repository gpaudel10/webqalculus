const contactForm = document.querySelector("#contact-form");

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
