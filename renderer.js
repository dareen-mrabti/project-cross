const { ipcRenderer } = require('electron');

const newArtworkButton = document.getElementById('newArtworkButton');
const artworkList = document.getElementById('artworkList');
const emptyMessage = document.getElementById('emptyMessage');
const artworkCount = document.getElementById('artworkCount');

let artworks = [];

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderArtworks() {
  artworkList.innerHTML = '';
  artworkCount.textContent = `${artworks.length} saved`;

  if (artworks.length === 0) {
    emptyMessage.style.display = 'block';
    return;
  }

  emptyMessage.style.display = 'none';

  artworks.forEach((artwork) => {
    const card = document.createElement('article');
    card.className = 'artwork-card';
    card.innerHTML = `
      <div class="artwork-info">
        <h3>${escapeHtml(artwork.title)}</h3>
        <p class="artist-name">by ${escapeHtml(artwork.artist)}</p>
        <p class="description">${escapeHtml(artwork.description)}</p>
      </div>
      <button class="delete-button" data-id="${artwork.id}">Delete</button>
    `;

    artworkList.appendChild(card);
  });
}

newArtworkButton.addEventListener('click', () => {
  ipcRenderer.send('open-add-window');
});

artworkList.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete-button')) {
    const artworkId = Number(event.target.dataset.id);
    ipcRenderer.send('delete-artwork', artworkId);
  }
});

ipcRenderer.on('artworks-updated', (event, updatedArtworks) => {
  artworks = updatedArtworks;
  renderArtworks();
});

ipcRenderer.send('request-artworks');
