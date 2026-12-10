import {
    createPlantCard,
    fetchPlants,
    filterPlants,
    initializeNavigation,
    loadPreferences,
    savePreferences
} from "./site.js";

initializeNavigation();
setFooterInformation();
showFormSubmission();

const plannerForm = document.querySelector(".planner-form");
const calendarFilters = document.querySelector(".calendar-filters");

if (plannerForm || calendarFilters) {
    const form = plannerForm || calendarFilters;
    const results = document.querySelector("#planner-results, #calendar-results");
    const status = document.querySelector("#planner-status, #calendar-status");
    const zoneInput = form.querySelector("#zone");
    const rainfallInput = form.querySelector("#rainfall");
    const rainSeasonInput = form.querySelector("#rain-season");

    try {
        const plants = await fetchPlants();
        const preferences = loadPreferences();
        zoneInput.value = preferences.zone;
        rainfallInput.value = preferences.rainfall;
        rainSeasonInput.value = preferences.rainSeason;

        function updatePlantList() {
            const selectedPreferences = {
                zone: zoneInput.value,
                rainfall: rainfallInput.value,
                rainSeason: rainSeasonInput.value
            };
            const matchingPlants = filterPlants(plants, selectedPreferences);

            savePreferences(selectedPreferences);
            results.replaceChildren(...matchingPlants.map(createPlantCard));
            status.textContent = matchingPlants.length
                ? `${matchingPlants.length} plants match your selections.`
                : "No plants matched those choices. Try changing a filter.";
        }

        if (plannerForm) {
            plannerForm.addEventListener("submit", (event) => {
                event.preventDefault();
                updatePlantList();
            });
        } else {
            calendarFilters.addEventListener("change", updatePlantList);
        }

        updatePlantList();
    } catch (error) {
        console.error("Could not load the plant list:", error);
        status.textContent = "The plant list could not be loaded. Please try again later.";
    }
}

function setFooterInformation() {
    const currentYear = document.querySelector("#currentYear");
    const lastModified = document.querySelector("#lastModified");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }
    if (lastModified) {
        lastModified.textContent = document.lastModified;
    }
}

function showFormSubmission() {
    const details = document.querySelector("#submission-details");
    if (!details) {
        return;
    }

    const query = new URLSearchParams(window.location.search);
    const entries = [
        ["Name", query.get("name")],
        ["Email", query.get("email")],
        ["Plant", query.get("plant")],
        ["USDA zone", query.get("zone") ? `Zone ${query.get("zone")}` : ""],
        ["Growing notes", query.get("notes")]
    ].filter(([, value]) => value);
    const message = document.querySelector("#submission-message");

    if (entries.length === 0) {
        message.textContent = "No suggestion details were provided. Please use the suggestion form first.";
        return;
    }

    message.textContent = "Here is what you entered:";
    entries.forEach(([term, value]) => {
        const termElement = document.createElement("dt");
        const valueElement = document.createElement("dd");
        termElement.textContent = term;
        valueElement.textContent = value;
        details.append(termElement, valueElement);
    });
}
