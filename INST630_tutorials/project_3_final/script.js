const slidesContainer = document.getElementById("slides");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let slides = [];
let current = 0;

Chart.defaults.color = "#b9b5aa";
Chart.defaults.font.family = "Arial, sans-serif";

function formatMoney(value) {
    if (value === 0) return "$0";
    if (value >= 1e9) return "$" + (value / 1e9).toLocaleString() + "B";
    if (value >= 1e6) return "$" + (value / 1e6).toLocaleString() + "M";
    return "$" + (value / 1e3).toLocaleString() + "K";
}

function makeScatter(canvasId, points, color, radius, tooltipLabel, useLog) {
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
                    type: useLog ? "logarithmic" : "linear",
                    beginAtZero: !useLog,
                    title: { display: true, text: "Revenue (USD)" },
                    ticks: {
                        callback: value => {
                            if (useLog && !/^10*$/.test(String(value))) return "";
                            return formatMoney(value);
                        }
                    },
                    grid: { color: "rgba(255, 255, 255, 0.08)" }
                }
            }
        }
    });
}

function makeGenreBar(canvasId, movies, color) {
    const counts = {};
    movies.forEach(m => {
        counts[m.genre] = (counts[m.genre] || 0) + 1;
    });

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    new Chart(document.getElementById(canvasId), {
        type: "bar",
        data: {
            labels: sorted.map(entry => entry[0]),
            datasets: [{
                data: sorted.map(entry => entry[1]),
                backgroundColor: color
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: { label: ctx => `${ctx.parsed.y} movies` }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: "Genre" },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    title: { display: true, text: "Number of movies" },
                    ticks: { precision: 0 },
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
            ctx => `${ctx.raw.x}: $${ctx.raw.y.toLocaleString()}`, true);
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
            ctx => `${ctx.raw.title} (${ctx.raw.x}): $${ctx.raw.y.toLocaleString()}`, false);
        featuredMovies = movies;
        buildGenreExplorer();
        movies.forEach(addMovieSlide);
        slidesContainer.appendChild(document.getElementById("explore-intro-slide"));
        slidesContainer.appendChild(document.getElementById("genres-featured-slide"));
        slidesContainer.appendChild(document.getElementById("genre-explorer-slide"));
        slidesContainer.appendChild(document.getElementById("explorer-slide"));
        slidesContainer.appendChild(document.getElementById("trend-slide"));
        slidesContainer.appendChild(document.getElementById("closing-slide"));
        slidesContainer.appendChild(document.getElementById("end-slide"));
        makeGenreBar("chart-genres-featured", movies, "#e8b64c");
        showExtreme();
    } catch (error) {
        console.error(error);
        slidesContainer.insertAdjacentHTML(
            "beforeend",
            '<section class="slide"><p>Could not load the movie data.</p></section>'
        );
    }

    slides = document.querySelectorAll(".slide");
}

function posterHTML(movie) {
    return movie.poster
        ? `<img class="poster" src="${movie.poster}" alt="Poster for ${movie.title}" loading="lazy">`
        : `<div class="poster poster-placeholder" aria-hidden="true">Poster coming soon</div>`;
}

function infoHTML(movie, highlightKey) {
    const item = (label, value, key) =>
        `<div class="${key === highlightKey ? "highlight" : ""}"><dt>${label}</dt><dd>${value}</dd></div>`;

    return `
        <dl class="info">
            ${item("Year", movie.year, "year")}
            ${item("Genre", movie.genre, "genre")}
            ${item("Runtime", movie.runtime_min + " min", "runtime_min")}
            ${item("Rating", movie.rating.toFixed(1) + " / 10", "rating")}
            ${item("Budget", "$" + movie.budget_usd.toLocaleString(), "budget_usd")}
            ${item("Revenue", "$" + movie.revenue_usd.toLocaleString(), "revenue_usd")}
        </dl>`;
}

function addMovieSlide(movie) {
    const slide = document.createElement("section");
    slide.className = "slide movie-slide";
    slide.innerHTML = `
        <h2>
            <a class="title-link" href="${movie.wikipedia}" target="_blank" rel="noopener noreferrer"
               aria-label="${movie.title} on Wikipedia (opens in a new tab)">${movie.title}</a>
        </h2>
        <div class="movie-body">
            ${posterHTML(movie)}
            ${infoHTML(movie)}
        </div>
    `;
    slidesContainer.appendChild(slide);
}

let featuredMovies = [];

const roundedNumber = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));

const metricInfo = {
    rating: {
        title: "Rating",
        label: "rating",
        format: v => v.toFixed(1) + " out of 10",
        gap: d => d.toFixed(1) + " points"
    },
    runtime_min: {
        title: "Runtime",
        label: "runtime",
        format: v => roundedNumber(v) + " minutes",
        gap: d => roundedNumber(d) + " minutes"
    },
    budget_usd: {
        title: "Budget",
        label: "budget",
        format: v => "$" + Math.round(v).toLocaleString(),
        gap: d => "$" + Math.round(d).toLocaleString()
    },
    revenue_usd: {
        title: "Revenue",
        label: "revenue",
        format: v => "$" + Math.round(v).toLocaleString(),
        gap: d => "$" + Math.round(d).toLocaleString()
    }
};

function rankCardHTML(movie, key, label) {
    const info = metricInfo[key];
    return `
        <div class="rank-card">
            ${posterHTML(movie)}
            <div class="rank-text">
                <span class="rank-label">${label}</span>
                <h3>${movie.title} (${movie.year})</h3>
            </div>
            <p class="rank-value">${info.title}: ${info.format(movie[key])}</p>
        </div>
    `;
}

function showExtreme() {
    const key = document.getElementById("explorer-category").value;
    const checked = document.querySelector('input[name="explorer-direction"]:checked');
    const resultBox = document.getElementById("explorer-result");

    if (!key || !checked) {
        resultBox.innerHTML = "";
        return;
    }

    const direction = checked.value;
    const info = metricInfo[key];

    const sorted = [...featuredMovies].sort((a, b) =>
        direction === "highest" ? b[key] - a[key] : a[key] - b[key]);

    const [first, second, third] = sorted;
    const directionLabel = direction === "highest" ? "Highest" : "Lowest";

    const sentence = `${first.title} (${first.year}) has the ${direction} ${info.label} of the ${sorted.length} movies, at ${info.format(first[key])}.`;

    resultBox.innerHTML = `
        ${rankCardHTML(first, key, directionLabel)}
        ${rankCardHTML(second, key, "Runner-up")}
        ${rankCardHTML(third, key, "Runner-up")}
        <p class="explorer-sentence">${sentence}</p>
    `;
}

function buildGenreExplorer() {
    const select = document.getElementById("genre-select");
    const genres = [...new Set(featuredMovies.map(m => m.genre))].sort();

    genres.forEach(genre => {
        const option = document.createElement("option");
        option.value = genre;
        option.textContent = genre;
        select.appendChild(option);
    });

    select.addEventListener("change", showGenre);
}

function genreCardHTML(movie) {
    return `
        <div class="rank-card">
            ${posterHTML(movie)}
            <div class="rank-text">
                <h3>${movie.title} (${movie.year})</h3>
            </div>
            <p class="rank-value">Genre: ${movie.genre}</p>
        </div>
    `;
}

function showGenre() {
    const genre = document.getElementById("genre-select").value;
    const resultBox = document.getElementById("genre-result");

    if (!genre) {
        resultBox.innerHTML = "";
        return;
    }

    const matches = featuredMovies.filter(m => m.genre === genre);
    const layout = matches.length > 4 ? "genre-grid two-columns" : "genre-grid";
    resultBox.innerHTML = `<div class="${layout}">${matches.map(genreCardHTML).join("")}</div>`;
}

let trendChart = null;
let trendKey = "";

const trendAxisTitle = {
    rating: "Rating (out of 10)",
    runtime_min: "Runtime (minutes)",
    budget_usd: "Budget (USD)",
    revenue_usd: "Revenue (USD)"
};

function trendTick(key, value) {
    if (key === "budget_usd" || key === "revenue_usd") return formatMoney(value);
    if (key === "runtime_min") return value + " min";
    return value;
}

function showTrend() {
    const key = document.getElementById("trend-category").value;
    if (!key) return;

    trendKey = key;
    const info = metricInfo[key];
    const isMoney = key === "budget_usd" || key === "revenue_usd";
    const points = featuredMovies.map(m => ({ x: m.year, y: m[key], title: m.title }));
    const canvas = document.getElementById("chart-trend");

    document.getElementById("trend-wrap").hidden = false;
    canvas.setAttribute("aria-label",
        `Scatter chart of ${info.label} by release year for the ${points.length} featured blockbusters`);

    if (!trendChart) {
        const years = points.map(p => p.x);

        trendChart = new Chart(canvas, {
            type: "scatter",
            data: {
                datasets: [{
                    data: points,
                    showLine: false,
                    borderColor: "#e8b64c",
                    borderWidth: 2,
                    backgroundColor: "#e8b64c",
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.raw.title} (${ctx.raw.x}): ${metricInfo[trendKey].format(ctx.raw.y)}`
                        }
                    }
                },
                scales: {
                    x: {
                        min: Math.min(...years) - 1,
                        max: Math.max(...years) + 1,
                        title: { display: true, text: "Release year" },
                        ticks: { callback: value => String(value) },
                        grid: { color: "rgba(255, 255, 255, 0.08)" }
                    },
                    y: {
                        beginAtZero: isMoney,
                        title: { display: true, text: trendAxisTitle[key] },
                        ticks: { callback: value => trendTick(trendKey, value) },
                        grid: { color: "rgba(255, 255, 255, 0.08)" }
                    }
                }
            }
        });
    }

    trendChart.data.datasets[0].data = points;
    trendChart.options.scales.y.beginAtZero = isMoney;
    trendChart.options.scales.y.title.text = trendAxisTitle[key];
    trendChart.update();
}

function showSlide(index) {
    slides[current].classList.remove("active");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("active");
}

prevBtn.addEventListener("click", () => showSlide(current - 1));
nextBtn.addEventListener("click", () => showSlide(current + 1));

document.getElementById("explorer-category").addEventListener("change", showExtreme);
document.querySelectorAll('input[name="explorer-direction"]').forEach(radio =>
    radio.addEventListener("change", showExtreme));
document.getElementById("trend-category").addEventListener("change", showTrend);

loadMovies();
buildAllMoviesChart();