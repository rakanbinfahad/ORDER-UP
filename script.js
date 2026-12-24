"use strict";

(() => {

const zones = {

    food: [
        "Blacknight",
        "Funky",
        "Johnny Rockets",
        "Calictus",
        "Dank",
        "California Burger",
        "Pick",
        "Dot Wings",
        "Flod",
        "Sold Out",
        "Nora Burger",
        "Plenty Salad",
        "Los Tacos",
        "Shake It Burger",
        "Westwood",
        "Flork",
        "Melt Lab",
        "Chapizza",
        "Auntie Anne's",
        "Dave's Hot Chicken"
    ],

    drinks: [
        "Quokka",
        "Feels",
        "Iota",
        "Goya Coffee & Health Bar",
        "خطوة جمل",
        "Carbonate",
        "Toby's Estate",
        "Ralph's Coffee",
        "Peet's",
        "Chalzo",
        "ماتشا",
        "Nac"
    ],

    dessert: [
        "Uptown Donuts",
        "Mat Cookies"
    ]

};

const TARGET = 3;
const STORAGE_KEY = "orderUpFreeChoice20261225";

const PREFIX = {
    food: "F",
    drinks: "D",
    dessert: "S"
};

const LABEL = {
    food: "Food",
    drinks: "Drinks",
    dessert: "Dessert"
};

const restaurants = Object.entries(zones).flatMap(
    ([zone, names]) =>
        names.map((name, index) => ({
            name,
            zone,
            index,
            code: PREFIX[zone] + String(index + 1).padStart(2, "0")
        }))
);

const byCode = new Map(
    restaurants.map(r => [r.code, r])
);

const $ = id => document.getElementById(id);
const boothButtons = new Map();

let selectedZone = "food";
let selectedCode = "";
let collected = [];
let scannerPromise = null;
let scanSession = null;

try {

    const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (Array.isArray(saved)) {

        collected = [...new Set(
            saved.filter(code => byCode.has(code))
        )].slice(0, TARGET);

    }

} catch (_) {}

function saveProgress() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(collected)
        );

    } catch (_) {}

}

function element(tag, className, content) {

    const el = document.createElement(tag);

    if (className) el.className = className;

    if (content !== undefined) {
        el.textContent = content;
    }

    return el;

}

/* PAGE NAVIGATION */

function openPage(page) {

    document.querySelectorAll(".page").forEach(el => {
        el.hidden = el.id !== page;
    });

    document.querySelectorAll(".bottom-nav button").forEach(btn => {

        btn.classList.toggle(
            "active",
            btn.dataset.page === page
        );

    });

}

document.querySelectorAll(".bottom-nav button").forEach(btn => {

    btn.addEventListener("click", () => {

        openPage(btn.dataset.page);
        window.scrollTo(0, 0);

    });

});

$("startOrder").addEventListener("click", () => {

    openPage(
        collected.length === TARGET
            ? "missionPage"
            : "mapPage"
    );

    document.querySelector(".page:not([hidden])")
        .scrollIntoView({ behavior: "smooth" });

});

/* QR VALIDATION */

function normalizePath(path) {

    return path
        .replace(/\/index\.html$/i, "/")
        .replace(/\/+$/, "") || "/";

}

function extractCode(input) {

    if (!input) return null;

    let code = String(input).trim();

    try {

        const url = new URL(code);

        const official =
            url.origin === "https://rakanbinfahad.github.io" &&
            normalizePath(url.pathname) === "/ORDER-UP";

        const current =
            url.origin === location.origin &&
            normalizePath(url.pathname) ===
            normalizePath(location.pathname);

        if (!official && !current) return null;

        code = url.searchParams.get("station") || "";

    } catch (_) {}

    code = code.trim().toUpperCase();

    return byCode.has(code) ? code : null;

}

function feedback(message, error = false) {

    const box = $("scanFeedback");

    box.textContent = message;
    box.hidden = !message;
    box.classList.toggle("error", error);

}

function verifyCode(input) {

    if (!input) return;

    openPage("missionPage");

    const code = extractCode(input);

    if (!code) {

        feedback("Invalid station QR code.", true);
        return;

    }

    if (collected.includes(code)) {

        feedback(
            byCode.get(code).name + " already collected.",
            true
        );

        return;

    }

    if (collected.length >= TARGET) {

        feedback("Your order is already complete!", true);
        return;

    }

    collected.push(code);

    saveProgress();
    render();

    if (collected.length === TARGET) {

        feedback("Congratulations! Your reward is unlocked.");
        celebrate();

    } else {

        feedback(
            byCode.get(code).name + " — Pickup completed!"
        );

    }

}

/* MAP */

function buildMap() {

    const plan = element("div");
    plan.id = "courtyardPlan";

    const canvas = document.createElement("canvas");

    canvas.width = 1240;
    canvas.height = 500;

    plan.append(canvas);

    const ctx = canvas.getContext("2d");

    if (ctx) {

        ctx.fillStyle = "#eadcc2";
        ctx.fillRect(0, 0, 1240, 500);

        ctx.fillStyle = "#b8aa8d";
        ctx.fillRect(15, 15, 1210, 65);

        for (let x = 20; x < 1210; x += 55) {

            ctx.fillStyle = "#fff9e9";

            ctx.beginPath();
            ctx.moveTo(x, 20);
            ctx.lineTo(x + 52, 20);
            ctx.lineTo(x + 26, 75);
            ctx.closePath();
            ctx.fill();

        }

        ctx.fillStyle = "#fff7e8";
        ctx.fillRect(15, 230, 1210, 85);

        ctx.strokeStyle = "#d94235";
        ctx.lineWidth = 5;
        ctx.setLineDash([12, 10]);

        ctx.beginPath();
        ctx.moveTo(50, 272);
        ctx.lineTo(1190, 272);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = "#193c35";
        ctx.font = "bold 16px Arial";

        ctx.fillText("ENTRANCE", 25, 250);
        ctx.fillText("MAIN WALKWAY", 545, 250);
        ctx.fillText("FINISH", 1150, 250);

        for (let x = 40; x < 1200; x += 90) {

            ctx.fillStyle = "#69875c";
            ctx.beginPath();
            ctx.arc(x, 478, 17, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#9fb58a";
            ctx.beginPath();
            ctx.arc(x - 5, 473, 10, 0, Math.PI * 2);
            ctx.fill();

        }

    }

    restaurants.forEach(r => {

        let x, y;

        if (r.zone === "food") {

            x = 80 + (r.index % 10) * 110;
            y = 90 + Math.floor(r.index / 10) * 70;

        } else if (r.zone === "drinks") {

            x = 80 + (r.index % 6) * 110;
            y = 325 + Math.floor(r.index / 6) * 70;

        } else {

            x = 950 + r.index * 110;
            y = 370;

        }

        const btn = element(
            "button",
            "site-booth " + r.zone
        );

        btn.style.left = x + "px";
        btn.style.top = y + "px";

        const logo = element("img", "booth-logo");

        logo.alt = "";

        const extensions =
            ["F12", "F20", "S01"].includes(r.code)
                ? ["jpg", "png", "jpeg", "webp"]
                : ["png", "jpg", "jpeg", "webp"];

        let attempt = 0;

        logo.onerror = () => {

            attempt++;

            if (attempt < extensions.length) {

                logo.src =
                    "./logo-" + r.code + "." + extensions[attempt];

            } else {

                logo.remove();

            }

        };

        btn.append(
            logo,
            element("span", "", r.name),
            element("span", "booth-code", r.code)
        );

        logo.src =
            "./logo-" + r.code + "." + extensions[0];

        btn.addEventListener("click", () => {
            showRestaurant(r.code);
        });

        boothButtons.set(r.code, btn);

        plan.append(btn);

    });

    $("festivalMap").replaceChildren(plan);

}

/* RESTAURANT DETAILS */

function showRestaurant(code) {

    const restaurant = byCode.get(code);

    if (!restaurant) return;

    selectedCode = code;

    const panel = $("selectedRestaurant");

    panel.replaceChildren(

        element("h3", "", restaurant.name),

        element(
            "p", "",
            LABEL[restaurant.zone] + " · Booth " + code
        ),

        element(
            "p", "",
            collected.includes(code)
                ? "✓ Collected"
                : "Visit this booth to collect your pickup."
        )

    );

    const img = element("img");

    img.alt = "QR Code " + code;

    const paths = [
        "./" + code + ".png",
        "./QR/" + code + ".png",
        "./qr/" + code + ".png"
    ];

    let attempt = 0;

    img.onerror = () => {

        if (selectedCode !== code || !img.isConnected) return;

        attempt++;

        if (attempt < paths.length) {

            img.src = paths[attempt];

        } else {

            img.remove();

            panel.append(
                element("p", "muted", "Use the printed station QR.")
            );

        }

    };

    panel.append(img);

    img.src = paths[0];

}

/* RESTAURANT LIST */

function renderList() {

    const list = $("restaurantList");

    list.replaceChildren();

    document.querySelectorAll("[data-zone]").forEach(btn => {

        btn.classList.toggle(
            "active",
            btn.dataset.zone === selectedZone
        );

    });

    restaurants
        .filter(r => r.zone === selectedZone)
        .forEach(r => {

            const row = element(
                "button",
                "restaurant-row"
            );

            row.append(

                element("span", "", r.name),

                element(
                    "span", "row-code",
                    r.code + (
                        collected.includes(r.code)
                            ? " ✓"
                            : " →"
                    )
                )

            );

            row.addEventListener("click", () => {

                openPage("mapPage");
                showRestaurant(r.code);

                const booth = boothButtons.get(r.code);

                if (booth) {

                    $("festivalMap").scrollLeft =
                        Math.max(0, booth.offsetLeft - 30);

                }

                $("selectedRestaurant").scrollIntoView({
                    block: "nearest"
                });

            });

            list.append(row);

        });

}

document.querySelectorAll("[data-zone]").forEach(btn => {

    btn.addEventListener("click", () => {

        selectedZone = btn.dataset.zone;

        renderList();

    });

});

/* DELIVERY MISSION */

function render() {

    const count = collected.length;
    const percent = Math.round(count / TARGET * 100);

    $("heroPercent").textContent = percent + "%";

    $("heroFill").style.width = percent + "%";

    $("heroStops").textContent = count + " / 3 Stops";

    $("heroNext").textContent =
        count === TARGET
            ? "ORDER COMPLETE!"
            : "Choose any restaurant";

    $("startOrder").textContent =
        count === TARGET
            ? "VIEW YOUR REWARD →"
            : count > 0
                ? "CONTINUE YOUR ORDER →"
                : "START YOUR ORDER →";

    $("routeStatus").textContent =
        count === TARGET
            ? "🎉 ORDER COMPLETE!"
            : "Choose any restaurant · " + count + "/3 completed";

    boothButtons.forEach((btn, code) => {

        btn.classList.toggle(
            "route-collected",
            collected.includes(code)
        );

    });

    if (selectedCode) {

        const status = $("selectedRestaurant")
            .querySelectorAll("p")[1];

        if (status) {

            status.textContent = collected.includes(selectedCode)
                ? "✓ Collected"
                : "Visit this booth to collect your pickup.";

        }

    }

    const box = $("missionBox");

    box.replaceChildren();

    const progressCard = element("div", "mission-progress");

    const progressRow = element("div", "mission-progress-row");

    progressRow.append(

        element("h3", "", count + " / 3 Stops Completed"),

        element("strong", "", percent + "%")

    );

    const progress = document.createElement("progress");

    progress.max = TARGET;
    progress.value = count;

    progressCard.append(progressRow, progress);
    box.append(progressCard);

    for (let i = 0; i < TARGET; i++) {

        const r = byCode.get(collected[i]);

        const card = element(
            "div",
            "mission-card" + (r ? " collected" : "")
        );

        const content = element("div", "stop-content");

        content.append(

            element(
                "h3", "",
                r ? r.name : "Choose any restaurant"
            ),

            element(
                "p", "",
                r
                    ? LABEL[r.zone] + " · Booth " + r.code
                    : "Scan any participating booth"
            )

        );

        card.append(

            element(
                "div", "stop-icon",
                r ? "✓" : String(i + 1)
            ),

            content,

            element(
                "span", "stop-status",
                r ? "Collected" : "Pending"
            )

        );

        box.append(card);

    }

    const actions = element("div", "mission-actions");

    const manual = element(
        "button", "manual-code", "Enter Station Code"
    );

    manual.disabled = count === TARGET;

    manual.addEventListener("click", () => {

        verifyCode(
            prompt("Enter station code (e.g. F05)")
        );

    });

    const reset = element(
        "button", "secondary", "New Mission"
    );

    reset.addEventListener("click", () => {

        if (
            collected.length &&
            !confirm("Start a new mission and reset progress?")
        ) return;

        collected = [];

        saveProgress();
        feedback("");
        render();

    });

    actions.append(manual, reset);

    box.append(actions);

    /* REWARD */

    const reward = element(
        "div",
        "reward" + (count === TARGET ? " reward-ticket" : "")
    );

    if (count === TARGET) {

        const copy = element(
            "button", "primary", "COPY CODE"
        );

        copy.addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText("YDA");
                copy.textContent = "✓ COPIED!";

            } catch (_) {

                copy.textContent = "Code: YDA";

            }

        });

        reward.append(

            element("p", "", "YDA FOOD FESTIVAL 6"),

            element("h2", "", "🎉 ORDER COMPLETE!"),

            element("p", "", "3 / 3 Stops Completed"),

            element("p", "", "YOUR REWARD CODE"),

            element("div", "ticket-code", "YDA"),

            copy,

            element("p", "", "Demo Reward · Diner Edition")

        );

    } else {

        reward.append(

            element("h2", "", "🔒 Reward Locked"),

            element(
                "p", "",
                "Collect " + (TARGET - count) + " more pickup" +
                (TARGET - count === 1 ? "." : "s.")
            )

        );

    }

    box.append(reward);

    $("scanQRButton").disabled =
        count === TARGET || Boolean(scanSession);

    renderList();

}

/* CELEBRATION */

function celebrate() {

    if (
        matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const colors = [
        "#c93630",
        "#193c35",
        "#ffd48c",
        "#267768"
    ];

    for (let i = 0; i < 40; i++) {

        const piece = element("div", "order-confetti");

        piece.style.left = Math.random() * 100 + "vw";

        piece.style.background = colors[i % colors.length];

        piece.style.animationDelay = Math.random() + "s";

        document.body.append(piece);

        setTimeout(() => piece.remove(), 4000);

    }

}

/* QR CAMERA */

function loadScanner() {

    if (typeof window.Html5Qrcode === "function") {
        return Promise.resolve();
    }

    if (!scannerPromise) {

        scannerPromise = new Promise((resolve, reject) => {

            const script = document.createElement("script");

            script.src =
                "https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js";

            script.async = true;

            const timer = setTimeout(() => {

                script.remove();
                reject(new Error("Scanner timed out"));

            }, 12000);

            script.onload = () => {

                clearTimeout(timer);

                if (typeof window.Html5Qrcode === "function") {

                    resolve();

                } else {

                    reject(new Error("Scanner unavailable"));

                }

            };

            script.onerror = () => {

                clearTimeout(timer);
                script.remove();
                reject(new Error("Scanner failed"));

            };

            document.head.append(script);

        }).catch(error => {

            scannerPromise = null;

            throw error;

        });

    }

    return scannerPromise;

}

async function closeScanner(session, code = null) {

    if (!session || session.closing) return;

    session.closing = true;

    const dialog = $("scannerDialog");

    if (dialog.open) dialog.close();

    try {

        if (session.starting) await session.starting;

    } catch (_) {}

    try {

        if (session.scanner && session.scanner.isScanning) {

            await session.scanner.stop();

        }

    } catch (_) {}

    try {

        if (session.scanner) session.scanner.clear();

    } catch (_) {}

    if (scanSession === session) {

        scanSession = null;

        $("qrReader").replaceChildren();

        $("scanQRButton").disabled =
            collected.length === TARGET;

    }

    if (code) verifyCode(code);

}

async function startScanner() {

    if (scanSession || collected.length >= TARGET) return;

    const session = {
        scanner: null,
        starting: null,
        closing: false
    };

    scanSession = session;

    feedback("");

    $("scanQRButton").disabled = true;

    $("scanMessage").textContent =
        "Loading camera scanner...";

    $("scannerDialog").showModal();

    try {

        await loadScanner();

        if (session.closing || scanSession !== session) return;

        session.scanner = new window.Html5Qrcode("qrReader");

        $("scanMessage").textContent =
            "Allow camera access.";

        session.starting = session.scanner.start(

            { facingMode: "environment" },

            {
                fps: 10,

                qrbox: (width, height) => {

                    const size = Math.floor(
                        Math.min(width, height) * .7
                    );

                    return {
                        width: size,
                        height: size
                    };

                }

            },

            decoded => {

                if (session.closing || scanSession !== session) return;

                const code = extractCode(decoded);

                if (!code) {

                    $("scanMessage").textContent =
                        "Invalid QR code. Try another.";

                    return;

                }

                void closeScanner(session, code);

            },

            () => {}

        );

        await session.starting;

        if (!session.closing) {

            $("scanMessage").textContent =
                "Align the QR code inside the frame.";

        }

    } catch (_) {

        if (!session.closing) {

            $("scanMessage").textContent =
                "Camera unavailable. Use Enter Station Code instead.";

        }

    }

}

$("scanQRButton").addEventListener(
    "click",
    startScanner
);

$("closeScanner").addEventListener("click", () => {

    void closeScanner(scanSession);

});

$("scannerDialog").addEventListener("cancel", event => {

    event.preventDefault();

    void closeScanner(scanSession);

});

/* INITIALIZE WEBSITE */

buildMap();
render();
openPage("missionPage");

const url = new URL(location.href);

if (url.searchParams.has("station")) {

    const code = url.searchParams.get("station");

    url.searchParams.delete("station");

    try {

        history.replaceState(null, "", url.href);

    } catch (_) {}

    verifyCode(code);

}

})();