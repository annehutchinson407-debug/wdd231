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
    moreInfo.hidden = true;
    moreInfo.textContent = item.moreInfo;

    const button = document.createElement("button");
    button.className = "learn-more";
    button.type = "button";
    button.setAttribute("aria-controls", moreInfo.id);
    button.textContent = "Learn more";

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
        interestGrid.replaceChildren(...discoverItems.map(createInterestCard));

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
