document.querySelector("#currentYear").textContent = new Date().getFullYear();
document.querySelector("#lastModified").textContent = document.lastModified;

const menuToggle = document.querySelector(".menu-button");
const navigation = document.querySelector("#primary-navigation");
const interestGrid = document.querySelector("#interest-grid");
const visitMessage = document.querySelector("#visit-message");
const lastVisitKey = "haikuDiscoverLastVisit";

menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("is-open");
});

function renderVisitMessage() {
    const now = Date.now();
    const storedVisit = localStorage.getItem(lastVisitKey);

    if (storedVisit) {
        const days = Math.floor((now - Number(storedVisit)) / (24 * 60 * 60 * 1000));
        if (days < 1) {
            visitMessage.textContent = "Back so soon! Awesome!";
        } else {
            const unit = days === 1 ? "day" : "days";
            visitMessage.textContent = `You last visited ${days} ${unit} ago.`;
        }
    } else {
        visitMessage.textContent = "Welcome! Let us know if you have any questions.";
    }

    localStorage.setItem(lastVisitKey, String(now));
}

function createInterestCard(item) {
    return `
        <article class="interest-card" style="grid-area: ${item.area}">
            <h2>${item.name}</h2>
            <figure>
                <img src="images/${item.image}" alt="${item.name}" width="300" height="200" loading="lazy">
                <figcaption>${item.name}</figcaption>
            </figure>
            <address>${item.address}</address>
            <p>${item.description}</p>
            <p id="${item.id}-details" class="interest-more-info" hidden>${item.moreInfo}</p>
            <button class="learn-more" type="button" aria-controls="${item.id}-details">Learn more</button>
        </article>`;
}

async function renderInterestCards() {
    try {
        const response = await fetch("data/discover.json");
        if (!response.ok) {
            throw new Error(`Could not load discover data (${response.status})`);
        }

        const discoverItems = await response.json();
        interestGrid.innerHTML = discoverItems.map(createInterestCard).join("");

        interestGrid.querySelectorAll(".learn-more").forEach((button) => {
            button.addEventListener("click", () => {
                const moreInfo = document.getElementById(button.getAttribute("aria-controls"));
                moreInfo.hidden = !moreInfo.hidden;
                button.textContent = moreInfo.hidden ? "Learn more" : "Show less";
            });
        });
    } catch (error) {
        console.error("Unable to load Haiku discover places.", error);
        interestGrid.textContent = "Discover places could not be loaded. Please try again later.";
    }
}

renderInterestCards();
renderVisitMessage();
