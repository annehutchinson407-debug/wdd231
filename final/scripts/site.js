export function initializeNavigation() {
    document.documentElement.classList.add("js");

    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector("#primary-navigation");

    if (menuButton && navigation) {
        menuButton.addEventListener("click", () => {
            const isOpen = navigation.classList.toggle("is-open");
            menuButton.setAttribute("aria-expanded", String(isOpen));
        });
    }

    const dialog = document.querySelector("#plant-dialog");
    const closeButton = document.querySelector(".dialog-close");

    if (dialog && closeButton) {
        closeButton.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    }
}

export async function fetchPlants() {
    const response = await fetch(new URL("../data/plants.json", import.meta.url));
    if (!response.ok) {
        throw new Error(`Plant data request failed with status ${response.status}.`);
    }

    const plants = await response.json();
    if (!Array.isArray(plants)) {
        throw new Error("Plant data must be a list.");
    }
    return plants;
}

export function loadPreferences() {
    return {
        zone: readPreference("all-seasons-zone", "6"),
        rainfall: readPreference("all-seasons-rainfall", "any"),
        rainSeason: readPreference("all-seasons-rain-season", "any")
    };
}

export function savePreferences(preferences) {
    try {
        localStorage.setItem("all-seasons-zone", preferences.zone);
        localStorage.setItem("all-seasons-rainfall", preferences.rainfall);
        localStorage.setItem("all-seasons-rain-season", preferences.rainSeason);
    } catch (error) {
        console.error("Could not save garden preferences in local storage:", error);
    }
}

export function filterPlants(plants, preferences) {
    return plants.filter((plant) => {
        const zoneMatches = Number(preferences.zone) >= plant.minZone
            && Number(preferences.zone) <= plant.maxZone;
        const rainfallMatches = preferences.rainfall === "any"
            || plant.rainfall === preferences.rainfall;
        const seasonMatches = preferences.rainSeason === "any"
            || plant.rainSeason === preferences.rainSeason;

        return zoneMatches && rainfallMatches && seasonMatches;
    });
}

export function createPlantCard(plant) {
    const card = document.createElement("article");
    card.className = "plant-card";

    const category = document.createElement("p");
    category.className = "plant-category";
    category.textContent = plant.category;

    const name = document.createElement("h3");
    name.textContent = plant.name;

    const details = document.createElement("dl");
    const facts = [
        ["USDA zones", `${plant.minZone}–${plant.maxZone}`],
        ["Planting time", plant.sowing],
        ["Rainfall", `${capitalize(plant.rainfall)}; mostly ${plant.rainSeason}`]
    ];

    facts.forEach(([term, value]) => {
        const termElement = document.createElement("dt");
        const valueElement = document.createElement("dd");
        termElement.textContent = term;
        valueElement.textContent = value;
        details.append(termElement, valueElement);
    });

    const moreButton = document.createElement("button");
    moreButton.className = "text-button";
    moreButton.type = "button";
    moreButton.textContent = `More about ${plant.name}`;
    moreButton.addEventListener("click", () => {
        const dialog = document.querySelector("#plant-dialog");
        const dialogTitle = document.querySelector("#dialog-title");
        const dialogDescription = document.querySelector("#dialog-description");

        if (dialog && dialogTitle && dialogDescription) {
            dialogTitle.textContent = plant.name;
            dialogDescription.textContent = plant.notes;
            dialog.showModal();
        }
    });

    card.append(category, name, details, moreButton);
    return card;
}

function readPreference(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch (error) {
        console.error(`Could not read ${key} from local storage:`, error);
        return fallback;
    }
}

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}
