let currentBookName = "";
let currentReaderName = "";
let selectedHighlightColor = "sage";
let activeReviewColorFilter = "all";
let activeReviewBookFilter = "all";
function getRegisteredReaders() {
    return JSON.parse(localStorage.getItem('nookRegisteredReaders') || '[]');
}
function getShelfStorageKey(readerName) {
    return `nookShelf_${readerName.toLowerCase()}`;
}
function getReviewsStorageKey(readerName) {
    return `nookReviews_${readerName.toLowerCase()}`;
}
function getRatingsStorageKey(readerName) {
    return `nookRatings_${readerName.toLowerCase()}`;
}
function renderShelfForReader(readerName) {
    const shelf = document.getElementById('book-keeper');
    if (!shelf) return;
    shelf.innerHTML = '';
    const savedBooks = JSON.parse(localStorage.getItem(getShelfStorageKey(readerName)) || '[]');
    if (savedBooks.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'the-base';
        emptyMsg.innerText = 'The books you read live here 🏷️!';
        shelf.appendChild(emptyMsg);
        return;
    }
    savedBooks.forEach(bookTitle => {
        const bookSpine = document.createElement('div');
        bookSpine.className = 'saved-book-spine';
        bookSpine.innerText = bookTitle;
        bookSpine.title = bookTitle;
        shelf.appendChild(bookSpine);
    });
}
function setReviewColorFilter(colorFilter, clickedBtn) {
    activeReviewColorFilter = colorFilter;
    document.querySelectorAll('.filter-pill').forEach(btn => btn.classList.remove('active'));
    if (clickedBtn) {
        clickedBtn.classList.add('active');
    }
    const readerKeyName = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    renderReviewsForReader(readerKeyName);
}
function setReviewBookFilter(bookTitle) {
    activeReviewBookFilter = bookTitle;
    const readerKeyName = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    renderReviewsForReader(readerKeyName);
}
function populateReviewBookFilter(savedQuotes, savedRatings) {
    const select = document.getElementById('review-book-filter');
    if (!select) return;
    const bookNames = [
        ...savedQuotes.map(item => item.book),
        ...savedRatings.map(entry => entry.book)
    ].filter(Boolean);
    const uniqueBooks = [...new Set(bookNames)];
    if (activeReviewBookFilter !== 'all' && !uniqueBooks.includes(activeReviewBookFilter)) {
        activeReviewBookFilter = 'all';
    }
    select.innerHTML = '<option value="all">📚 All Books</option>';
    uniqueBooks.forEach(bookTitle => {
        const option = document.createElement('option');
        option.value = bookTitle;
        option.textContent = `📖 ${bookTitle}`;
        select.appendChild(option);
    });
    select.value = activeReviewBookFilter;
}
function saveBookRating() {
    const titleInput = document.getElementById('review-book-title-input');
    const ratingSelect = document.getElementById('review-rating-select');

    const book = titleInput.value.trim() || currentBookName;
    if (!book) {
        alert("Type a book title or open a PDF first ⭐");
        return;
    }
    const reader = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    const key = getRatingsStorageKey(reader);
    const ratings = JSON.parse(localStorage.getItem(key) || '[]');

    ratings.push({
        book: book,
        stars: ratingSelect.value
    });
    localStorage.setItem(key, JSON.stringify(ratings));
    titleInput.value = '';
    renderReviewsForReader(reader);
}
function showBookRatings(reader) {
    const list = document.getElementById('saved-reviews-list');
    if (!list) return;

    const ratings = JSON.parse(localStorage.getItem(getRatingsStorageKey(reader)) || '[]');
    const visibleRatings = ratings.filter(entry =>
        activeReviewBookFilter === 'all' || entry.book === activeReviewBookFilter
    );

    visibleRatings.forEach(item => {
        const card = document.createElement('div');
        card.className = 'review-quote-card';
        card.innerText = `📖 ${item.book} — ${item.stars}`;
        list.appendChild(card);
    });
}
function renderReviewsForReader(readerName) {
    const list = document.getElementById('saved-reviews-list');
    if (!list) return;
    list.innerHTML = '';

    const savedQuotes = JSON.parse(localStorage.getItem(getReviewsStorageKey(readerName)) || '[]');
    const savedRatings = JSON.parse(localStorage.getItem(getRatingsStorageKey(readerName)) || '[]');
    populateReviewBookFilter(savedQuotes, savedRatings);

    showBookRatings(readerName);

    const filteredEntries = savedQuotes
        .map((item, originalIndex) => ({ item, originalIndex }))
        .filter(({ item }) => {
            const matchesColor = activeReviewColorFilter === 'all' || item.color === activeReviewColorFilter;
            const matchesBook = activeReviewBookFilter === 'all' || item.book === activeReviewBookFilter;
            return matchesColor && matchesBook;
        })
        .reverse();

    if (list.children.length === 0 && filteredEntries.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'reviews-empty';
        emptyMsg.innerText = (savedQuotes.length === 0 && savedRatings.length === 0)
            ? 'No ratings or highlights saved yet — rate a book above or save a quote while reading 🌿'
            : 'No items match those filters yet ✨';
        list.appendChild(emptyMsg);
        return;
    }

    filteredEntries.forEach(({ item, originalIndex }) => {
        const card = document.createElement('article');
        card.className = `review-quote-card highlight-${item.color}`;
        const bookBadge = document.createElement('div');
        bookBadge.className = 'quote-book-title';
        bookBadge.innerText = `📖 ${item.book}`;
        const quoteText = document.createElement('blockquote');
        quoteText.className = 'quote-body';
        quoteText.innerText = `“${item.quote}”`;
        card.appendChild(bookBadge);
        card.appendChild(quoteText);
        if (item.note) {
            const noteText = document.createElement('p');
            noteText.className = 'quote-note';
            noteText.innerText = `💭 ${item.note}`;
            card.appendChild(noteText);
        }
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'quote-delete-btn';
        deleteBtn.innerText = 'Remove';
        deleteBtn.onclick = () => deleteHighlight(originalIndex);
        card.appendChild(deleteBtn);
        list.appendChild(card);
    });
}
function registerReader() {
    const nameInput = document.getElementById('codename').value.trim();
    if (!nameInput) {
        alert("Psst! Tell us what to call you first 🍄");
        return;
    }
    const registeredReaders = getRegisteredReaders();
    const normalizedName = nameInput.toLowerCase();

    if (registeredReaders.some(reader => reader.toLowerCase() === normalizedName)) {
        alert("username already taken");
        return;
    }
    registeredReaders.push(nameInput);
    localStorage.setItem('nookRegisteredReaders', JSON.stringify(registeredReaders));
    currentReaderName = nameInput;
    localStorage.setItem('nookLastReader', nameInput);
    document.getElementById('greeting-text').innerText = `Good evening, ${nameInput}!`;
    document.getElementById('logging-in-stuff').style.display = 'none';
    document.getElementById('main-app-wrapper').style.display = 'block';

    renderShelfForReader(nameInput);
    renderReviewsForReader(nameInput);
}
function switchReader() {
    currentReaderName = "";
    activeReviewColorFilter = "all";
    activeReviewBookFilter = "all";
    localStorage.removeItem('nookLastReader');
    document.getElementById('main-app-wrapper').style.display = 'none';
    document.getElementById('logging-in-stuff').style.display = 'flex';
    document.getElementById('codename').value = "";
}

function switchTab(tabName, clickedBtn) {
    const allTabs = document.querySelectorAll('.reading-tab');
    allTabs.forEach(tab => tab.style.display = 'none');
    const allBtns = document.querySelectorAll('.action-butn');
    allBtns.forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).style.display = 'block';
    clickedBtn.classList.add('active');
}

function handlePDFUpload(event) {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
        currentBookName = file.name.replace(".pdf", "");
        const fileURL = URL.createObjectURL(file);
        document.getElementById('upload-box').style.display = 'none';
        document.getElementById('reader-workspace').style.display = 'block';
        document.getElementById('current-book-title').innerText = `📖 Reading: ${currentBookName}`;
        document.getElementById('pdf-viewer').src = `${fileURL}#toolbar=0&navpanes=0`;
    } else {
        alert("Please upload a valid PDF file! 📄");
    }
}

function resetUpload() {
    document.getElementById('reader-workspace').style.display = 'none';
    document.getElementById('upload-box').style.display = 'block';
    document.getElementById('pdf-input').value = '';
    document.getElementById('pdf-viewer').src = '';
}
function saveCurrentBookToShelf() {
    if (!currentBookName) return;
    const readerKeyName = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    const storageKey = getShelfStorageKey(readerKeyName);
    const savedBooks = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!savedBooks.includes(currentBookName)) {
        savedBooks.push(currentBookName);
        localStorage.setItem(storageKey, JSON.stringify(savedBooks));
    }
    renderShelfForReader(readerKeyName);
    alert(`"${currentBookName}" was added to your shelf! 🌿`);
}
function selectHighlightColor(colorName, clickedSwatch) {
    selectedHighlightColor = colorName;
    document.querySelectorAll('.color-swatch').forEach(btn => btn.classList.remove('active'));
    if (clickedSwatch) {
        clickedSwatch.classList.add('active');
    }
}
function saveHighlightToReviews() {
    const quoteInput = document.getElementById('highlight-quote-input');
    const noteInput = document.getElementById('highlight-note-input');
    const quote = quoteInput.value.trim();
    const note = noteInput.value.trim();
    if (!quote) {
        alert("Paste it here✨");
        return;
    }
    const readerKeyName = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    const storageKey = getReviewsStorageKey(readerKeyName);
    const savedQuotes = JSON.parse(localStorage.getItem(storageKey) || '[]');
    savedQuotes.push({
        book: currentBookName || "Untitled Book",
        quote,
        note,
        color: selectedHighlightColor
    });
    localStorage.setItem(storageKey, JSON.stringify(savedQuotes));
    quoteInput.value = '';
    noteInput.value = '';
    renderReviewsForReader(readerKeyName);
    alert("Highlight saved 🌿");
}
function deleteHighlight(index) {
    const readerKeyName = currentReaderName || localStorage.getItem('nookLastReader') || 'guest';
    const storageKey = getReviewsStorageKey(readerKeyName);
    const savedQuotes = JSON.parse(localStorage.getItem(storageKey) || '[]');
    savedQuotes.splice(index, 1);
    localStorage.setItem(storageKey, JSON.stringify(savedQuotes));
    renderReviewsForReader(readerKeyName);
}
function openReadTabAndUpload() {
    const readBtn = document.querySelector(".top-nav-tabs button[onclick*=\"switchTab('read'\"]");
    if (readBtn) {
        switchTab('read', readBtn);
    }
    document.getElementById('pdf-input').click();
}
function parseSpotifyUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;

    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch {
        return null;
    }
    const host = parsed.hostname.replace(/^www\./, '');
    if (host !== 'open.spotify.com') return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    const allowedTypes = ['track', 'album', 'playlist', 'episode'];
    if (parts.length < 2 || !allowedTypes.includes(parts[0])) return null;

    return `https://open.spotify.com/embed/${encodeURIComponent(parts[0])}/${encodeURIComponent(parts[1])}`;
}
function loadSoundtrack() {
    const input = document.getElementById('soundtrack-url');
    const status = document.getElementById('soundtrack-status');
    const playerContainer = document.getElementById('soundtrack-player');
    const embedSrc = parseSpotifyUrl(input.value);
    if (!embedSrc) {
        status.textContent = 'Paste a valid open.spotify.com link (track, album, or playlist).';
        playerContainer.style.display = 'none';
        playerContainer.innerHTML = '';
        return;
    }
    playerContainer.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = embedSrc;
    iframe.width = '100%';
    iframe.height = '152';
    iframe.frameBorder = '0';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.style.borderRadius = '12px';
    playerContainer.appendChild(iframe);
    playerContainer.style.display = 'block';
    status.textContent = 'Spotify player ready — settle in and read.';
    localStorage.setItem('nookSpotifyUrl', input.value.trim());
}
function clearSoundtrack() {
    document.getElementById('soundtrack-url').value = '';
    document.getElementById('soundtrack-status').textContent = '';
    const playerContainer = document.getElementById('soundtrack-player');
    playerContainer.innerHTML = '';
    playerContainer.style.display = 'none';
    localStorage.removeItem('nookSpotifyUrl');
}
window.addEventListener('DOMContentLoaded', () => {
    const lastReader = localStorage.getItem('nookLastReader');
    if (lastReader) {
        currentReaderName = lastReader;
        document.getElementById('greeting-text').innerText = `Good evening, ${lastReader}!`;
        document.getElementById('logging-in-stuff').style.display = 'none';
        document.getElementById('main-app-wrapper').style.display = 'block';
        renderShelfForReader(lastReader);
        renderReviewsForReader(lastReader);
    }
});
