const slidesContainer = document.getElementById("slides");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let slides = [];
let current = 0;

Chart.defaults.color = "#b9b5aa";
Chart.defaults.font.family = "Arial, sans-serif";

function formatMoney(value) {
    if (value >= 1e9) {
        return "$" + (value / 1e9).toLocaleString() + "B";
    }
    return "$" + (value / 1e6).toLocaleString() + "M";
}

function makeScatter(canvasId, points, color, radius, tooltipLabel) {
    const years = points.map(p => p.x);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);

    new Chart(document.getElementById(canvasId), {
        type: "scatter",
        data: {
            datasets: [{
                data: points,
                backgroundColor: color,
                pointRadius: radius
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: tooltipLabel } }
            },
            scales: {
                x: {
                    min: minYear - 1,
                    max: maxYear + 1,
                    title: { display: true, text: "Release year" },
                    ticks: { callback: value => String(value) },
                    grid: { color: "rgba(255, 255, 255, 0.08)" }
                },
                y: {
                    beginAtZero: true,
                    title: { display: true, text: "Revenue (USD)" },
                    ticks: { callback: value => formatMoney(value) },
                    grid: { color: "rgba(255, 255, 255, 0.08)" }
                }
            }
        }
    });
}

async function buildAllMoviesChart() {
    try {
        const response = await fetch("movie_blockbusters.json");
        const all = await response.json();
        const points = all.map(m => ({ x: m.year, y: m.revenue_usd }));

        makeScatter("chart-all", points, "rgba(232, 182, 76, 0.35)", 2,
            ctx => `${ctx.raw.x}: $${ctx.raw.y.toLocaleString()}`);
    } catch (error) {
        console.error(error);
    }
}

async function loadMovies() {
    try {
        const response = await fetch("blockbuster_movies_20.json");
        const movies = await response.json();

        movies.sort((a, b) => a.year - b.year);
        const featuredPoints = movies.map(m => ({
            x: m.year,
            y: m.revenue_usd,
            title: m.title
        }));
        makeScatter("chart-featured", featuredPoints, "#e8b64c", 6,
            ctx => `${ctx.raw.title} (${ctx.raw.x}): $${ctx.raw.y.toLocaleString()}`);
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
buildAllMoviesChart();