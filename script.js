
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

const festivalMap = document.getElementById("festivalMap");
const restaurantList = document.getElementById("restaurantList");
const selectedRestaurant = document.getElementById("selectedRestaurant");
const missionBox = document.getElementById("missionBox");

function getCode(zone, index) {

    return prefixes[zone] +
        String(index + 1).padStart(2, "0");
}

// Show restaurant QR

function showRestaurant(restaurant, code) {

    selectedRestaurant.innerHTML = "";

    const name = document.createElement("h3");
    name.textContent = restaurant;

    const number = document.createElement("p");
    number.textContent = "Booth " + code;

    const qr = document.createElement("img");

    qr.src = "./" + code + ".png"; = "./" + code + ".png"; = "./" + code + ".png";
    qr.alt = "QR Code " + code;
    qr.style.width = "200px";
    qr.style.maxWidth = "100%";
    qr.style.display = "block";
    qr.style.margin = "15px auto";

    qr.onerror = function() {

        const message = document.createElement("p");
        message.textContent = "QR image not found. Check the QR folder.";
        selectedRestaurant.appendChild(message);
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

        zones[zone].forEach(function(restaurant) {

            const item = document.createElement("p");
            item.textContent = restaurant;

            restaurantList.appendChild(item);
        });
    };
});

// Random mission

function createMission() {

    return Object.keys(zones).map(function(zone) {

        const index = Math.floor(
            Math.random() * zones[zone].length
        );

        return {
            name: zones[zone][index],
            zone: zone,
            code: getCode(zone, index),
            completed: false
        };
    });
}

// Save progress

let mission = createMission();

try {

    const saved = localStorage.getItem("orderUpMission");

    if (saved) {

        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed) && parsed.length === 3) {
            mission = parsed;
        }
    }

} catch (error) {
    console.log("Starting new mission");
}

function saveMission() {

    try {
        localStorage.setItem(
            "orderUpMission",
            JSON.stringify(mission)
        );
    } catch (error) {
        console.log("Storage unavailable");
    }
}

// Verify QR or station code

function verifyCode(rawCode) {

    const input = typeof rawCode === "string"
        ? rawCode
        : prompt("Enter station code:");

    if (!input) return;

    const code = input.trim().toUpperCase();

    const stop = mission.find(function(item) {
        return item.code === code;
    });

    if (!stop) {

        alert("This station is not part of your mission.");

        return;
    }

    if (stop.completed) {

        alert("Already collected!");

        return;
    }

    stop.completed = true;

    saveMission();
    renderMission();

    alert("Pickup completed!");
}

// Delivery mission

function renderMission() {

    const completed = mission.filter(function(stop) {
        return stop.completed;
    }).length;

    const percentage = Math.round(completed / 3 * 100);

    missionBox.innerHTML = `
        <h3>${completed} / 3 Stops Completed</h3>
        <progress value="${completed}" max="3"></progress>
        <h3>${percentage}%</h3>
    `;

    mission.forEach(function(stop) {

        const card = document.createElement("div");
        card.className = "mission-card";

        card.innerHTML = `
            <h3>${stop.name}</h3>
            <p>${stop.zone} | Booth ${stop.code}</p>
            <p>${stop.completed ? "✓ Collected" : "Pending"}</p>
        `;

        missionBox.appendChild(card);
    });

    const scanButton = document.createElement("button");
    scanButton.textContent = "Enter Station Code";

    scanButton.onclick = function() {
        verifyCode();
    };

    missionBox.appendChild(scanButton);

    const reward = document.createElement("div");
    reward.className = "reward";

    if (completed === 3) {

        reward.innerHTML = `
            <h2>🎉 ORDER COMPLETE!</h2>
            <p>Reward Unlocked</p>
            <h3>YDA</h3>
            <p>Demo Reward</p>
        `;

    } else {

        reward.innerHTML = `
            <h2>🔒 Reward Locked</h2>
            <p>Complete all 3 pickups</p>
        `;
    }

    missionBox.appendChild(reward);

    const reset = document.createElement("button");
    reset.textContent = "New Mission";

    reset.onclick = function() {

        mission = createMission();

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

["food", "drinks", "dessert"].forEach(function(zone) {

    const letters = {
        food: "F",
        drinks: "D",
        dessert: "S"
    };

    document.querySelectorAll("." + zone + " .booth")
    .forEach(function(booth, index) {

        booth.onclick = function() {

            const code = letters[zone] +
                String(index + 1).padStart(2, "0");

            const panel = document.getElementById("selectedRestaurant");

            panel.textContent = booth.textContent;

            const qr = document.createElement("img");

            qr.src = "./" + code + ".png"; = "./" + code + ".png";
            qr.style.width = "200px";
            qr.style.display = "block";
            qr.style.margin = "15px auto";

            qr.onerror = function() {
                qr.onerror = null;
                qr.src = "./" + code + ".png"; = "./QR/" + code + ".png";
            };

            panel.appendChild(qr);
        };
    });
});
