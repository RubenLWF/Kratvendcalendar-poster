(function () {
  const card = document.getElementById("beer-card");
  const message = document.getElementById("message");
  const beerImage = document.getElementById("beer-image");
  const title = document.getElementById("title");
  const abv = document.getElementById("abv");
  const description = document.getElementById("description");
  const dayNumber = document.getElementById("day-number");

  function showMessage(text) {
    card.hidden = true;
    message.textContent = text;
    message.hidden = false;
  }

  function renderPoster(beer) {
    dayNumber.textContent = beer.day;

    beerImage.src = `images/${beer.image}`;
    beerImage.alt = beer.name;

    title.textContent = beer.name;
    abv.textContent = `${beer.abv}% ABV`;
    description.textContent = beer.description || "";

    message.hidden = true;
    card.hidden = false;
  }

  // All date logic runs on Amsterdam wall-clock time, regardless of the device's timezone.
  const amsterdamFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  });

  function amsterdamNow() {
    const now = new Date();
    const parts = {};
    for (const { type, value } of amsterdamFormat.formatToParts(now)) {
      parts[type] = Number(value);
    }
    return {
      month: parts.month - 1, // December = 11
      day: parts.day,
      msSinceMidnight:
        ((parts.hour * 60 + parts.minute) * 60 + parts.second) * 1000 + now.getMilliseconds(),
    };
  }

  // override with ?day=N
  function getOverride() {
    const params = new URLSearchParams(location.search);
    if (params.has("day")) {
      const day = parseInt(params.get("day"), 10);
      if (!isNaN(day) && day >= 1 && day <= 31) {
        return { month: 11, day };
      }
    }
    return null;
  }

  function render() {
    fetch("data.json", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) {
          throw new Error("Failed to load data.json: " + r.status);
        }
        return r.json();
      })
      .then((data) => {
        const { month, day } = getOverride() || amsterdamNow();

        if (month !== 11) {
          showMessage("The Kratvend Calendar opens on December 1st.");
          return;
        }
        if (day > 24) {
          showMessage("That's all for this year. Merry Christmas!");
          return;
        }

        const beers = Array.isArray(data.beers) ? data.beers : [];
        const found = beers.find((b) => Number(b.day) === day);
        if (found) {
          renderPoster(found);
        } else {
          showMessage("No entry found for December " + day + ".");
        }
      })
      .catch((err) => {
        console.error(err);
        showMessage(
          "Unable to load data. Check that data.json is present and valid."
        );
      });
  }

  // The poster stays open on a screen for days: re-render just after Amsterdam midnight.
  // Assumes a 24h day, so it can be off by an hour on DST switch days (March/October only).
  function scheduleNextDay() {
    const delay = 24 * 60 * 60 * 1000 - amsterdamNow().msSinceMidnight + 5000;
    setTimeout(() => {
      render();
      scheduleNextDay();
    }, delay);
  }

  render();
  if (!getOverride()) {
    scheduleNextDay();
  }
})();
