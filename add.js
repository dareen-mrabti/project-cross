const { ipcRenderer } = require('electron');

const artworkForm = document.getElementById('artworkForm');
const titleInput = document.getElementById('title');
const artistInput = document.getElementById('artist');
const descriptionInput = document.getElementById('description');
const formMessage = document.getElementById('formMessage');

artworkForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const artist = artistInput.value.trim();
  const description = descriptionInput.value.trim();

  if (!title || !artist || !description) {
    formMessage.textContent = 'Please complete every field before saving.';
    return;
  }

  ipcRenderer.send('add-artwork', {
    title,
    artist,
    description
  });
});
