const track = document.getElementById("track");
const counter = document.getElementById("counter");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let movies = [];
let current = 0;

function money(n) {
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    return "$" + (n / 1e6).toFixed(1) + "M";
}

function buildSlide(m, maxRevenue) {
    const slide = document.createElement("section");
    slide.className = "slide";
    slide.innerHTML = `
        <h2>${m.title}</h2>
        <p class="meta">${m.year} &bull; ${m.genre}</p>
        <dl class="stats">
            <div><dt>Runtime</dt><dd>${m.runtime_min} min</dd></div>
            <div><dt>Rating</dt><dd>${m.rating.toFixed(1)} / 10</dd></div>
            <div><dt>Profit</dt><dd>${money(m.revenue_usd - m.budget_usd)}</dd></div>
        </dl>
        <div class="bars">
            <div class="bar-row">
                <span>Budget</span>
                <div class="bar-track"><div class="bar budget" style="width:${(m.budget_usd / maxRevenue) * 100}%"></div></div>
                <span>${money(m.budget_usd)}</span>
            </div>
            <div class="bar-row">
                <span>Revenue</span>
                <div class="bar-track"><div class="bar revenue" style="width:${(m.revenue_usd / maxRevenue) * 100}%"></div></div>
                <span>${money(m.revenue_usd)}</span>
            </div>
        </div>`;
    return slide;
}

function showSlide(index) {
    current = (index + movies.length) % movies.length; // wraps around
    track.style.transform = `translateX(-${current * 100}%)`;
    counter.textContent = `${current + 1} of ${movies.length}: ${movies[current].title}`;
}

async function init() {
    try {
        const response = await fetch("blockbuster_movies_20.json");
        if (!response.ok) throw new Error("HTTP " + response.status);
        movies = await response.json();
    } catch (err) {
        counter.className = "error";
        counter.textContent = "Could not load the movie data. Run the page from a local server (see instructions).";
        console.error(err);
        return;
    }
    const maxRevenue = Math.max(...movies.map(m => m.revenue_usd));
    movies.forEach(m => track.appendChild(buildSlide(m, maxRevenue)));
    showSlide(0);
}

prevBtn.addEventListener("click", () => movies.length && showSlide(current - 1));
nextBtn.addEventListener("click", () => movies.length && showSlide(current + 1));
document.addEventListener("keydown", (e) => {
    if (!movies.length) return;
    if (e.key === "ArrowLeft") showSlide(current - 1);
    if (e.key === "ArrowRight") showSlide(current + 1);
});

init();
