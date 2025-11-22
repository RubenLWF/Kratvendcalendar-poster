(function () {
  const content = document.getElementById("content");
  const beerImage = document.getElementById("beer-image");
  const title = document.getElementById("title");
  const abv = document.getElementById("abv");
  const description = document.getElementById("description");
  const dayNumber = document.getElementById("day-number");

  function renderError(errorText) {
    content.innerHTML = `<div class="error">${errorText}</div>`;
  }

  function renderPoster(beer) {
    dayNumber.textContent = beer.day;

    const imagePath = beer.image ? `images/${beer.image}` : "";
    beerImage.src = imagePath;
    beerImage.alt = beer.name;

    title.textContent = beer.name;

    abv.textContent = `ABV: ${beer.abv}%`;

    description.innerHTML = beer.description || "";
  }

  // override with ?day=N
  function getOverride() {
    const params = new URLSearchParams(location.search);
    if (params.has("day")) {
      const day = parseInt(params.get("day"), 10);
      if (!isNaN(day) && day >= 1 && day <= 31) {
        const now = new Date();
        return new Date(now.getFullYear(), 11, day);
      }
    }
    return null;
  }

  fetch("data.json")
    .then((r) => {
      if (!r.ok) {
        throw new Error("Failed to load data.json: " + r.status);
      }
      return r.json();
    })
    .then((data) => {
      const override = getOverride();
      const now = override || new Date();
      const month = now.getMonth(); // December = 11
      const day = now.getDate();

      if (month !== 11 || day < 1 || day > 24) {
        renderError("No data to display.");
        return;
      }

      const beers = Array.isArray(data.beers) ? data.beers : [];
      const found = beers.find((b) => Number(b.day) === day);
      if (found) {
        renderPoster(found);
      } else {
        renderError("No entry found for December " + day + ".");
      }
    })
    .catch((err) => {
      console.error(err);
      renderError(
        "Unable to load data. Check that `data.json` is present and valid."
      );
    });
})();
