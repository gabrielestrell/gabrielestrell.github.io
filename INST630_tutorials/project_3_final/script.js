// 1. Find the card on the page
const card = document.getElementById("movie-card");

// 2. A place to store the movies once they load
let movies = [];

// 3. Load the JSON file
async function loadMovies() {
    try {
        const response = await fetch("blockbuster_movies_20.json");
        movies = await response.json();
        showMovie(0);
    } catch (error) {
        card.innerHTML = "<p>Could not load the movie data.</p>";
        console.error(error);
    }
}

// 4. Put one movie into the card
function showMovie(index) {
    const movie = movies[index];

    card.innerHTML = `
        <h2>${movie.title}</h2>
        <p>${movie.year} | ${movie.genre} | ${movie.runtime_min} min</p>
        <p>Rating: ${movie.rating.toFixed(1)}</p>
        <p>Budget: $${movie.budget_usd.toLocaleString()}</p>
        <p>Revenue: $${movie.revenue_usd.toLocaleString()}</p>
    `;
}

// 5. Start
loadMovies();