const slidesContainer = document.getElementById("slides");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let slides = [];
let current = 0;

async function loadMovies() {
    try {
        const response = await fetch("blockbuster_movies_20.json");
        const movies = await response.json();

        movies.sort((a, b) => a.year - b.year);
        movies.forEach(addMovieSlide);
    } catch (error) {
        console.error(error);
        slidesContainer.insertAdjacentHTML(
            "beforeend",
            '<section class="slide"><p>Could not load the movie data.</p></section>'
        );
    }

    slides = document.querySelectorAll(".slide");
}

function addMovieSlide(movie) {
    const slide = document.createElement("section");
    slide.className = "slide movie-slide";

    const poster = movie.poster
        ? `<img class="poster" src="${movie.poster}" alt="Poster for ${movie.title}" loading="lazy">`
        : `<div class="poster poster-placeholder" aria-hidden="true">Poster coming soon</div>`;

    slide.innerHTML = `
        <h2>${movie.title}</h2>
        <div class="movie-body">
            ${poster}
            <dl class="info">
                <div><dt>Year</dt><dd>${movie.year}</dd></div>
                <div><dt>Genre</dt><dd>${movie.genre}</dd></div>
                <div><dt>Runtime</dt><dd>${movie.runtime_min} min</dd></div>
                <div><dt>Rating</dt><dd>${movie.rating.toFixed(1)} / 10</dd></div>
                <div><dt>Budget</dt><dd>$${movie.budget_usd.toLocaleString()}</dd></div>
                <div><dt>Revenue</dt><dd>$${movie.revenue_usd.toLocaleString()}</dd></div>
            </dl>
        </div>
    `;
    slidesContainer.appendChild(slide);
}

function showSlide(index) {
    slides[current].classList.remove("active");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("active");
}

prevBtn.addEventListener("click", () => showSlide(current - 1));
nextBtn.addEventListener("click", () => showSlide(current + 1));

loadMovies();