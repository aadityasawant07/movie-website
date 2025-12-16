// --- TVMaze API Configuration (No API Key Required) ---
const BASE_API_URL = "https://api.tvmaze.com/";
const FREE_MOVIE_DB_BASE_URL = "https://imdb.iamidiotareyoutoo.com/";
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const movieResults = document.getElementById("movie-results");
const detailModal = document.getElementById("detail-modal");
const modalBody = document.getElementById("modal-body");
const closeBtn = document.querySelector(".close-btn");

// Function to handle movie search (1. Search the movie)
async function searchMovies(query) {
    // Clear previous results and error messages
    movieResults.innerHTML = '<p class="initial-msg">Searching...</p>';
    
    // TVMaze uses the 'search/shows' endpoint, so we must filter the results for movies later.
    const searchUrl = `${BASE_API_URL}search/shows?q=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(searchUrl);
        const data = await response.json();

        movieResults.innerHTML = ''; // Clear "Searching..." message
        let foundMovies = false;

        if (data && data.length > 0) {
            data.forEach(result => {
                const show = result.show;
                
                // Filtering heuristic: TVMaze often classifies movies/miniseries as 'show'.
                // We rely on the IMDb ID format (ttXXXXXXX) to identify potential movies.
                if (show.externals && show.externals.imdb && show.externals.imdb.startsWith("tt")) {
                    displayMovieCard(show);
                    foundMovies = true;
                }
            });
        }

        if (!foundMovies) {
            movieResults.innerHTML = '<p class="error-msg">No reliable movie results found for that title. TVMaze focuses more on TV Shows.</p>';
        }

    } catch (error) {
        console.error("Error fetching search results:", error);
        movieResults.innerHTML = '<p class="error-msg">An error occurred while connecting to the TVMaze API.</p>';
    }
}

// Function to display a single movie card
function displayMovieCard(movie) {
    // 2. Can see poster (TVMaze provides image links)
    const posterUrl = movie.image && movie.image.medium ? movie.image.medium : 'https://via.placeholder.com/300x450?text=No+Poster';
    
    const card = document.createElement('div');
    card.classList.add('movie-card');
    card.setAttribute('data-imdb-id', movie.externals.imdb);

    // 3. Rating: TVMaze provides a rating, but it's *their* community rating, not IMDb/TMDB.
    const rating = movie.rating && movie.rating.average ? movie.rating.average.toFixed(1) : 'N/A';
    
    // 5. Release Date (When the movie was 'premiered' or first aired)
    const releaseDate = movie.premiered ? movie.premiered.substring(0, 4) : 'N/A';

    card.innerHTML = `
        <img src="${posterUrl}" alt="${movie.name} Poster" class="poster-img">
        <div class="card-info">
            <h3>${movie.name}</h3>
            <p class="rating">⭐ ${rating} (TVMaze)</p>
            <p class="release-date">Release: ${releaseDate}</p>
        </div>
    `;

    // Add click event to show details (and trailer)
    card.addEventListener('click', () => showMovieDetails(movie));
    movieResults.appendChild(card);
}

// Function to get movie details and trailer
// We pass the entire movie object since TVMaze gives us most of the data upfront.
async function showMovieDetails(movie) {
    modalBody.innerHTML = '<p style="text-align: center;">Loading movie details...</p>';
    detailModal.classList.remove('hidden');

    const title = movie.name;
    const summary = movie.summary || 'Summary not available.';

    // **LIMITATION EXPLAINED:**
    // TVMaze does NOT reliably provide a direct 'trailer' link for movies. 
    // We cannot fulfill requirement #4 without using a second API (like YouTube/OMDb) 
    // or manually linking to an external site. For this open-source-only constraint, 
    // we must skip the direct embed and link externally instead.
    const imdbLink = `https://www.imdb.com/title/${movie.externals.imdb}/`;

    modalBody.innerHTML = `
        <h2>${title}</h2>
        <p><strong>Released:</strong> ${movie.premiered || 'N/A'}</p>
        <p><strong>Rating:</strong> ⭐ ${movie.rating && movie.rating.average ? movie.rating.average.toFixed(1) : 'N/A'} (TVMaze)</p>
        
        <p class="movie-summary"><strong>Summary:</strong></p>
        <div class="summary-text">${summary}</div>
        
        <div class="trailer-container">
            <p style="text-align: center; color: #E50914;">
                <span style="font-weight: bold;">Trailer / Full Details Link:</span>
                Due to API limitations (No free trailer link), please view details on IMDb.
            </p>
            <a href="${imdbLink}" target="_blank" class="imdb-link-btn">View on IMDb (For Trailer & More)</a>
        </div>
    `;
    
    // Clean up summary HTML tags that often come with TVMaze data
    const summaryText = document.querySelector('.summary-text');
    if (summaryText) {
        summaryText.innerHTML = summary; // Using innerHTML to render the provided HTML summary
    }
}


// --- Event Listeners (Remain the same) ---

// 1. Search trigger
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        searchMovies(query);
    } else {
        movieResults.innerHTML = '<p class="error-msg">Please enter a movie title to search.</p>';
    }
});

// Allow search on Enter key press
searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        searchBtn.click();
    }
});

// Close modal when X button is clicked
closeBtn.addEventListener('click', () => {
    detailModal.classList.add('hidden');
    modalBody.innerHTML = '';
});

// Close modal when clicking outside the modal content
detailModal.addEventListener('click', (event) => {
    if (event.target === detailModal) {
        detailModal.classList.add('hidden');
        modalBody.innerHTML = '';
    }
});

// Initial load text
movieResults.innerHTML = '<p class="initial-msg">Type a movie name and hit Search!</p>';