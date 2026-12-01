const list = document.querySelector(".experiment-list");
const sort = document.querySelector("#experiment-sort");
const status = document.querySelector("#catalog-status");
const byTitle = new Intl.Collator("en", { sensitivity: "base", numeric: true });

function cardFor(entry) {
  const card = document.createElement("a");
  card.className = "experiment-card";
  card.href = entry.url;

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  if (entry.image) {
    const image = document.createElement("img");
    image.loading = "lazy";
    image.alt = entry.image.alt;
    if (entry.image.width) image.width = entry.image.width;
    if (entry.image.height) image.height = entry.image.height;
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = entry.image.src;
    thumb.append(image);
  }

  const text = document.createElement("div");
  text.className = "card-text";
  const title = document.createElement("div");
  title.className = "title";
  title.textContent = entry.title;
  const subtitle = document.createElement("div");
  subtitle.className = "subtitle";
  subtitle.textContent = entry.description;
  text.append(title, subtitle);
  card.append(thumb, text);
  return card;
}

async function loadCatalog() {
  const response = await fetch("experiments.json");
  if (!response.ok) throw new Error("Catalog request failed");
  const entries = (await response.json()).filter(entry => entry.visible === true);
  if (!entries.length) {
    status.textContent = "No experiments are visible yet.";
    return;
  }

  function render() {
    entries.sort((a, b) => {
      if (sort.value === "newest" && a.added !== b.added) return b.added.localeCompare(a.added);
      return byTitle.compare(a.title, b.title);
    });
    list.replaceChildren(...entries.map(cardFor));
  }

  render();
  sort.disabled = false;
  sort.addEventListener("change", render);
}

loadCatalog().catch(() => {
  status.textContent = "The experiment list could not be loaded. Refresh to try again.";
});
