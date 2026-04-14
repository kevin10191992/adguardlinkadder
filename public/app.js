const form = document.querySelector("#add-links-form");
const feedback = document.querySelector("#feedback");
const submitButton = document.querySelector("#submit-button");
const linksField = document.querySelector("#links");
const packageField = document.querySelector("#packageName");
const folderField = document.querySelector("#destinationFolder");
const autoStartField = document.querySelector("#autoStart");

const storageKeys = {
  packageName: "jd-mobile-link-adder.package",
  destinationFolder: "jd-mobile-link-adder.destinationFolder"
};

const setFeedback = (message, type = "") => {
  feedback.textContent = message;
  feedback.classList.remove("ok", "error");
  if (type) {
    feedback.classList.add(type);
  }
};

const setLoading = (isLoading) => {
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading
    ? "Enviando..."
    : "Enviar a JDownloader";
};

const loadPersistedValues = () => {
  packageField.value = localStorage.getItem(storageKeys.packageName) ?? "";
  folderField.value = localStorage.getItem(storageKeys.destinationFolder) ?? "";
};

const persistValues = () => {
  localStorage.setItem(storageKeys.packageName, packageField.value.trim());
  localStorage.setItem(storageKeys.destinationFolder, folderField.value.trim());
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const links = linksField.value.trim();
  if (!links) {
    setFeedback("Pega al menos un link.", "error");
    linksField.focus();
    return;
  }

  setLoading(true);
  setFeedback("Enviando links a JDownloader...");

  try {
    const response = await fetch("/api/add-links", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        links,
        packageName: packageField.value.trim(),
        destinationFolder: folderField.value.trim(),
        autoStart: autoStartField.checked
      })
    });

    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.message || "No se pudo enviar el link.");
    }

    persistValues();
    setFeedback(data.message || "Links enviados correctamente.", "ok");
    linksField.value = "";
    linksField.focus();
  } catch (error) {
    setFeedback(
      error instanceof Error
        ? error.message
        : "Error inesperado al enviar links.",
      "error"
    );
  } finally {
    setLoading(false);
  }
});

loadPersistedValues();
