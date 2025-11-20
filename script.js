(function () {
    const content = document.getElementById('content');

    function showMessage(text) {
        content.innerHTML = `<div class="message">${text}</div>`;
    }

    function renderBeer(beer) {
        const imagePath = beer.image ? `images/${beer.image}` : '';
        content.innerHTML = `
      <img src="${imagePath}" alt="${escapeHtml(beer.name)}" class="beer-image" onerror="this.style.display='none'">
      <h1>${escapeHtml(beer.name)}</h1>
      <div class="meta">Day ${beer.day} - ABV ${beer.abv}%</div>
      <div class="description">${escapeHtml(beer.description || '')}</div>
    `;
    }

    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // override with ?day=N
    function getOverride() {
        const params = new URLSearchParams(location.search);
        if (params.has('day')) {
            const day = parseInt(params.get('day'), 10);
            if (!isNaN(day) && day >= 1 && day <= 31) {
                const now = new Date();
                return new Date(now.getFullYear(), 11, day);
            }
        }
        return null;
    }

    fetch('data.json').then(r => {
        if (!r.ok) {
            throw new Error('Failed to load data.json: ' + r.status);
        }
        return r.json();
    }).then(data => {
        const override = getOverride();
        const now = override || new Date();
        const month = now.getMonth(); // December = 11
        const day = now.getDate();

        if (month !== 11 || day < 1 || day > 24) {
            showMessage('No data to display.');
            return;
        }

        const beers = Array.isArray(data.beers) ? data.beers : [];
        const found = beers.find(b => Number(b.day) === day);
        if (found) {
            renderBeer(found);
        } else {
            showMessage('No entry found for December ' + day + '.');
        }
    }).catch(err => {
        console.error(err);
        showMessage('Unable to load data. Check that `data.json` is present and valid.');
    });
})();
