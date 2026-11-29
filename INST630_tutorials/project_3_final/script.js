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
    slide.className = "slide";
    slide.innerHTML = `
        <h2>${movie.title}</h2>
        <p>${movie.year} | ${movie.genre} | ${movie.runtime_min} min</p>
        <p>Rating: ${movie.rating.toFixed(1)}</p>
        <p>Budget: $${movie.budget_usd.toLocaleString()}</p>
        <p>Revenue: $${movie.revenue_usd.toLocaleString()}</p>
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