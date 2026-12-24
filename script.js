
const zones = {
    food: [
        "Blacknight", "Funky", "Johnny Rockets",
        "Calictus", "Dank", "California Burger",
        "Pick", "Dot Wings", "Flod", "Sold Out",
        "Nora Burger", "Plenty Salad", "Los Tacos",
        "Shake It Burger", "Westwood", "Flork",
        "Melt Lab", "Chapizza", "Auntie Anne's",
        "Dave's Hot Chicken"
    ],

    drinks: [
        "Quokka", "Feels", "Iota",
        "Goya Coffee & Health Bar", "خطوة جمل",
        "Carbonate", "Toby's Estate",
        "Ralph's Coffee", "Peet's",
        "Chalzo", "ماتشا", "Nac"
    ],

    dessert: [
        "Uptown Donuts", "Mat Cookies"
    ]
};

const prefixes = {
    food: "F",
    drinks: "D",
    dessert: "S"
};

const TARGET = 3;

const festivalMap = document.getElementById("festivalMap");
const restaurantList = document.getElementById("restaurantList");
const selectedRestaurant = document.getElementById("selectedRestaurant");
const missionBox = document.getElementById("missionBox");

function getCode(zone, index) {
    return prefixes[zone] +
        String(index + 1).padStart(2, "0");
}

// All participating restaurants

const allRestaurants = Object.keys(zones).flatMap(function(zone) {
    return zones[zone].map(function(name, index) {
        return {
            name: name,
            zone: zone,
            code: getCode(zone, index)
        };
    });
});

// Show restaurant QR

function showRestaurant(restaurant, code) {

    selectedRestaurant.innerHTML = "";

    const name = document.createElement("h3");
    name.textContent = restaurant;

    const number = document.createElement("p");
    number.textContent = "Booth " + code;

    const qr = document.createElement("img");

    qr.src = "./" + code + ".png";
    qr.alt = "QR Code " + code;
    qr.style.width = "200px";
    qr.style.maxWidth = "100%";
    qr.style.display = "block";
    qr.style.margin = "15px auto";

    qr.onerror = function() {
        qr.onerror = null;
        qr.src = "./QR/" + code + ".png";
    };

    const instruction = document.createElement("p");
    instruction.textContent = "Scan QR Code — Demo";

    selectedRestaurant.appendChild(name);
    selectedRestaurant.appendChild(number);
    selectedRestaurant.appendChild(qr);
    selectedRestaurant.appendChild(instruction);
}

// Festival map

function createZone(zone, title) {

    const section = document.createElement("div");
    section.className = "map-zone " + zone;

    const heading = document.createElement("h3");
    heading.textContent = title;
    section.appendChild(heading);

    const booths = document.createElement("div");
    booths.className = "booths";

    zones[zone].forEach(function(restaurant, index) {

        const booth = document.createElement("button");
        booth.className = "booth";
        booth.textContent = restaurant;

        booth.onclick = function() {
            showRestaurant(
                restaurant,
                getCode(zone, index)
            );
        };

        booths.appendChild(booth);
    });

    section.appendChild(booths);

    return section;
}

festivalMap.appendChild(
    createZone("food", "Food Zone")
);

const walkway = document.createElement("div");
walkway.className = "walkway";
walkway.textContent =
    "ENTRANCE —— Main Walkway —— FINISH";

festivalMap.appendChild(walkway);

const bottomZones = document.createElement("div");
bottomZones.className = "bottom-zones";

bottomZones.appendChild(
    createZone("drinks", "Drinks Zone")
);

bottomZones.appendChild(
    createZone("dessert", "Dessert Zone")
);

festivalMap.appendChild(bottomZones);

// Restaurants list

document.querySelectorAll("[data-zone]")
.forEach(function(button) {

    button.onclick = function() {

        const zone = button.dataset.zone;

        restaurantList.innerHTML = "";

        zones[zone].forEach(function(restaurant, index) {

            const item = document.createElement("p");
            item.textContent = restaurant;
            item.style.cursor = "pointer";

            item.onclick = function() {
                showRestaurant(
                    restaurant,
                    getCode(zone, index)
                );
            };

            restaurantList.appendChild(item);
        });
    };
});

// Free choice mission

let mission = [];

const STORAGE_KEY = "orderUpFreeMissionV1";

try {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {

        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {

            const codes = new Set(
                parsed.map(function(item) {
                    return item.code;
                })
            );

            mission = allRestaurants.filter(function(item) {
                return codes.has(item.code);
            }).slice(0, TARGET);
        }
    }

} catch (error) {
    console.log("Starting new mission");
}

// Save progress

function saveMission() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(mission)
        );

    } catch (error) {
        console.log("Storage unavailable");
    }
}

// Verify any participating restaurant

function verifyCode(rawCode) {

    const input = typeof rawCode === "string"
        ? rawCode
        : prompt("Enter station code:");

    if (!input) return;

    let code = input.trim();

    try {

        const scannedUrl = new URL(code);

        code = scannedUrl.searchParams.get("station") || code;

    } catch (error) {
        // Input is a station code
    }

    code = code.trim().toUpperCase();

    const restaurant = allRestaurants.find(function(item) {
        return item.code === code;
    });

    if (!restaurant) {
        alert("Invalid restaurant QR Code.");
        return;
    }

    const alreadyCollected = mission.some(function(item) {
        return item.code === code;
    });

    if (alreadyCollected) {
        alert("Already collected!");
        return;
    }

    if (mission.length >= TARGET) {
        alert("Your order is already complete!");
        return;
    }

    mission.push(restaurant);

    saveMission();
    renderMission();

    if (mission.length === TARGET) {
        alert("Congratulations! Order complete!");
    } else {
        alert(restaurant.name + " — Pickup completed!");
    }
}

// Render mission

function renderMission() {

    const completed = mission.length;

    const percentage = Math.round(
        completed / TARGET * 100
    );

    missionBox.innerHTML = `
        <h3>${completed} / ${TARGET} Stops Completed</h3>

        <progress value="${completed}" max="${TARGET}"></progress>

        <h3>${percentage}%</h3>

        <p>Visit any 3 different restaurants, cafes or dessert shops.</p>
    `;

    mission.forEach(function(stop) {

        const card = document.createElement("div");
        card.className = "mission-card";

        card.innerHTML = `
            <h3>${stop.name}</h3>
            <p>${stop.zone} | Booth ${stop.code}</p>
            <p>✓ Collected</p>
        `;

        missionBox.appendChild(card);
    });

    for (let i = completed; i < TARGET; i++) {

        const card = document.createElement("div");
        card.className = "mission-card";

        card.innerHTML = `
            <h3>Stop ${i + 1}</h3>
            <p>Choose any restaurant</p>
            <p>Waiting for QR scan...</p>
        `;

        missionBox.appendChild(card);
    }

    const scanButton = document.createElement("button");
    scanButton.textContent = "Enter Station Code";
    scanButton.disabled = completed >= TARGET;

    scanButton.onclick = function() {
        verifyCode();
    };

    missionBox.appendChild(scanButton);

    const reward = document.createElement("div");
    reward.className = "reward";

    if (completed >= TARGET) {

        reward.innerHTML = `
            <h2>🎉 ORDER COMPLETE!</h2>
            <p>Reward Unlocked</p>
            <h3>YDA</h3>
            <p>Demo Reward</p>
        `;

    } else {

        reward.innerHTML = `
            <h2>🔒 Reward Locked</h2>
            <p>Collect ${TARGET - completed} more pickups</p>
        `;
    }

    missionBox.appendChild(reward);

    const reset = document.createElement("button");
    reset.textContent = "New Mission";

    reset.onclick = function() {

        if (!confirm("Start a new mission?")) return;

        mission = [];

        saveMission();
        renderMission();
    };

    missionBox.appendChild(reset);
}

saveMission();
renderMission();

// Handle scanned QR links

const url = new URL(window.location.href);

const station = url.searchParams.get("station");

if (station) {

    url.searchParams.delete("station");

    try {
        window.history.replaceState({}, "", url.href);
    } catch (error) {
        console.log("URL update unavailable");
    }

    verifyCode(station);

    missionBox.scrollIntoView({
        behavior: "smooth"
    });
}
