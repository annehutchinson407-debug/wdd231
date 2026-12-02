document.documentElement.classList.add("js");

document.querySelector("#currentYear").textContent = new Date().getFullYear();
document.querySelector("#lastModified").textContent = document.lastModified;

const menuToggle = document.querySelector(".menu-button");
const navigation = document.querySelector("#primary-navigation");
const interestGrid = document.querySelector("#interest-grid");
const visitMessage = document.querySelector("#visit-message");
const lastVisitKey = "haikuDiscoverLastVisit";

menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navigation.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

function renderVisitMessage() {
    const now = Date.now();
    const storedVisit = localStorage.getItem(lastVisitKey);
    const previousVisit = Number(storedVisit);

    if (!storedVisit || !Number.isFinite(previousVisit) || previousVisit <= 0) {
        visitMessage.textContent = "Welcome! Let us know if you have any questions.";
    } else {
        const elapsed = now - previousVisit;
        if (elapsed < 24 * 60 * 60 * 1000) {
            visitMessage.textContent = "Back so soon! Awesome!";
        } else {
            const days = Math.floor(elapsed / (24 * 60 * 60 * 1000));
            const unit = days === 1 ? "day" : "days";
            visitMessage.textContent = `You last visited ${days} ${unit} ago.`;
        }
    }

    localStorage.setItem(lastVisitKey, String(now));
}

function createInterestCard(item) {
    const card = document.createElement("article");
    card.className = "interest-card";
    card.style.gridArea = item.area;

    const heading = document.createElement("h2");
    heading.textContent = item.name;

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = `images/${item.image}`;
    image.alt = item.name;
    image.width = 300;
    image.height = 200;
    image.loading = "lazy";

    const caption = document.createElement("figcaption");
    caption.textContent = item.name;
    figure.append(image, caption);

    const address = document.createElement("address");
    address.textContent = item.address;

    const description = document.createElement("p");
    description.textContent = item.description;

    const moreInfo = document.createElement("p");
    moreInfo.id = `${item.id}-details`;
    moreInfo.className = "interest-more-info";
    moreInfo.textContent = item.moreInfo;
    moreInfo.hidden = true;

    const button = document.createElement("button");
    button.className = "learn-more";
    button.type = "button";
    button.textContent = "Learn more";
    button.setAttribute("aria-label", `Learn more about ${item.name}`);
    button.setAttribute("aria-controls", moreInfo.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
        moreInfo.hidden = !moreInfo.hidden;
        button.textContent = moreInfo.hidden ? "Learn more" : "Show less";
        button.setAttribute("aria-label", `${moreInfo.hidden ? "Learn more about" : "Show less about"} ${item.name}`);
        button.setAttribute("aria-expanded", String(!moreInfo.hidden));
    });

    card.append(heading, figure, address, description, moreInfo, button);
    return card;
}

async function renderInterestCards() {
    try {
        const response = await fetch("data/discover.json");
        if (!response.ok) {
            throw new Error(`Could not load discover data (${response.status})`);
        }

        const discoverItems = await response.json();
        if (!Array.isArray(discoverItems) || discoverItems.length !== 8) {
            throw new Error("Discover data must contain eight places.");
        }

        interestGrid.replaceChildren(...discoverItems.map(createInterestCard));
    } catch (error) {
        console.error("Unable to load Haiku discover places.", error);
        interestGrid.textContent = "Discover places could not be loaded. Please try again later.";
    }
}

try {
    renderVisitMessage();
} catch (error) {
    console.error("Unable to read or save the Haiku discover page visit date.", error);
    visitMessage.textContent = "Welcome! Let us know if you have any questions.";
}

renderInterestCards();
