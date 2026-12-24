"use strict";

(() => {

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

    const TARGET = 3;
    const STORAGE_KEY = "orderUpFreeChoice20261225";

    const SCANNER_URL =
        "https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js";

    const LIVE_ORIGIN = "https://rakanbinfahad.github.io";
    const LIVE_PATH = "/ORDER-UP";

    const restaurants = Object.entries(zones).flatMap(
        ([zone, names]) =>
            names.map((name, index) => ({
                name,
                zone,
                index,
                code: PREFIX[zone] +
                    String(index + 1).padStart(2, "0")
            }))
    );

    const byCode = new Map(
        restaurants.map(restaurant => [
            restaurant.code,
            restaurant
        ])
    );

    const $ = id => document.getElementById(id);

    const collected = loadProgress();
    const boothButtons = new Map();

    let selectedZone = "food";
    let selectedCode = "";
    let activePage = "missionPage";

    function loadProgress() {

        try {

            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            if (!Array.isArray(saved)) return [];

            return [...new Set(
                saved.filter(code => byCode.has(code))
            )].slice(0, TARGET);

        } catch (_) {
            return [];
        }
    }

    function saveProgress() {

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(collected)
            );
        } catch (_) {}
    }

    // PAGE NAVIGATION

    function openPage(page, scroll = true) {

        activePage = page;

        document.querySelectorAll(".page").forEach(element => {
            element.hidden = element.id !== page;
        });

        document.querySelectorAll(".bottom-nav button").forEach(button => {

            const active = button.dataset.page === page;

            button.classList.toggle("active", active);

            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }

        });

        if (scroll) window.scrollTo(0, 0);
    }

    document.querySelectorAll(".bottom-nav button").forEach(button => {

        button.addEventListener("click", () => {
            openPage(button.dataset.page);
        });

    });

    $("startOrder").addEventListener("click", () => {

        openPage(
            collected.length === TARGET
                ? "missionPage"
                : "mapPage"
        );

    });

    // QR CODE VALIDATION

    function normalizePath(path) {

        return path
            .replace(/\/index\.html$/i, "/")
            .replace(/\/+$/, "") || "/";
    }

    function extractCode(value) {

        if (typeof value !== "string") return null;

        let code = value.trim();

        if (!code) return null;

        try {

            const url = new URL(code);

            const isLive =
                url.origin === LIVE_ORIGIN &&
                normalizePath(url.pathname) === LIVE_PATH;

            const isThisPage =
                url.origin === location.origin &&
                normalizePath(url.pathname) ===
                normalizePath(location.pathname);

            if (!isLive && !isThisPage) return null;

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

        if (
            input === null ||
            input === undefined ||
            String(input).trim() === ""
        ) return;

        openPage("missionPage", false);

        const code = extractCode(input);

        if (!code) {

            feedback(
                "Invalid station QR code. Please use a participating restaurant's QR.",
                true
            );

            return;
        }

        if (collected.includes(code)) {

            feedback(
                byCode.get(code).name +
                " has already been collected.",
                true
            );

            return;
        }

        if (collected.length === TARGET) {

            feedback(
                "Your order is already complete! Start a new mission to play again.",
                true
            );

            return;
        }

        collected.push(code);

        saveProgress();
        render();

        feedback(
            collected.length === TARGET
                ? "Congratulations! Your reward is unlocked."
                : byCode.get(code).name + " — Pickup completed!"
        );

        if (collected.length === TARGET) {
            celebrateOrder();
        }

    }

    function createElement(tag, className, content) {

        const element = document.createElement(tag);

        if (className) element.className = className;

        if (content !== undefined) {
            element.textContent = content;
        }

        return element;
    }

    // RESTAURANT DETAILS

    function showRestaurant(code) {

        const restaurant = byCode.get(code);

        if (!restaurant) return;

        selectedCode = code;

        const panel = $("selectedRestaurant");

        panel.replaceChildren(

            createElement("h3", "", restaurant.name),

            createElement(
                "p",
                "muted",
                LABEL[restaurant.zone] + " · Booth " + code
            ),

            createElement(
                "p",
                "",
                collected.includes(code)
                    ? "✓ Collected"
                    : "Visit this booth to collect your pickup."
            )

        );

        const img = createElement("img");

        img.alt = "QR Code " + code;

        const paths = [
            "./" + code + ".png",
            "./QR/" + code + ".png",
            "./qr/" + code + ".png"
        ];

        let next = 0;

        img.onerror = () => {

            if (selectedCode !== code || !img.isConnected) return;

            next++;

            if (next < paths.length) {

                img.src = paths[next];

            } else {

                img.remove();

                panel.append(
                    createElement(
                        "p",
                        "muted",
                        "QR image not available online. Use the printed station QR."
                    )
                );

            }

        };

        panel.append(
            img,
            createElement("p", "muted", "QR preview · Booth " + code)
        );

        img.src = paths[0];
    }

    // FESTIVAL MAP

    function buildMap() {

        const plan = createElement("div");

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

            // SHADED WALKWAY

            for (let x = 20; x < 1210; x += 55) {

                ctx.fillStyle = "#fff9e9";

                ctx.beginPath();
                ctx.moveTo(x, 20);
                ctx.lineTo(x + 52, 20);
                ctx.lineTo(x + 26, 75);
                ctx.closePath();
                ctx.fill();

            }

            // MAIN WALKWAY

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

            function drawTree(x, y) {

                ctx.fillStyle = "#69875c";

                ctx.beginPath();
                ctx.arc(x, y, 17, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#9fb58a";

                ctx.beginPath();
                ctx.arc(x - 5, y - 5, 10, 0, Math.PI * 2);
                ctx.fill();

            }

            for (let x = 40; x < 1200; x += 90) {
                drawTree(x, 478);
            }

        }

        const jpgLogos = new Set(["F12", "F20", "S01"]);

        for (const restaurant of restaurants) {

            const { zone, code, name, index } = restaurant;

            let x, y;

            if (zone === "food") {

                x = 80 + (index % 10) * 110;
                y = 90 + Math.floor(index / 10) * 70;

            } else if (zone === "drinks") {

                x = 80 + (index % 6) * 110;
                y = 325 + Math.floor(index / 6) * 70;

            } else {

                x = 950 + index * 110;
                y = 370;

            }

            const button = createElement(
                "button",
                "site-booth " + zone
            );

            button.type = "button";
            button.dataset.code = code;

            button.style.left = x + "px";
            button.style.top = y + "px";

            button.setAttribute("aria-label", code + " " + name);

            const logo = createElement("img", "booth-logo");

            logo.alt = "";
            logo.loading = "lazy";

            const ext = jpgLogos.has(code)
                ? ["jpg", "png", "jpeg", "webp"]
                : ["png", "jpg", "jpeg", "webp"];

            let attempt = 0;

            logo.onerror = () => {

                attempt++;

                if (attempt < ext.length) {
                    logo.src = "./logo-" + code + "." + ext[attempt];
                } else {
                    logo.remove();
                }

            };

            button.append(

                logo,

                createElement("span", "", name),

                createElement("span", "booth-code", code)

            );

            logo.src = "./logo-" + code + "." + ext[0];

            button.addEventListener("click", () => {
                showRestaurant(code);
            });

            plan.append(button);

            boothButtons.set(code, button);

        }

        $("festivalMap").replaceChildren(plan);
    }

    function updateMap() {

        boothButtons.forEach((button, code) => {

            button.classList.toggle(
                "route-collected",
                collected.includes(code)
            );

        });

        $("routeStatus").textContent =
            collected.length === TARGET
                ? "🎉 ORDER COMPLETE!"
                : "Choose any restaurant · " +
                    collected.length + "/" + TARGET + " completed";

        if (selectedCode) {

            const panel = $("selectedRestaurant");

            const status = panel.querySelectorAll("p")[1];

            if (status) {

                status.textContent = collected.includes(selectedCode)
                    ? "✓ Collected"
                    : "Visit this booth to collect your pickup.";

            }

        }

    }

    // RESTAURANT LIST

    function renderList() {

        document.querySelectorAll("[data-zone]").forEach(button => {

            button.classList.toggle(
                "active",
                selectedZone === button.dataset.zone
            );

            button.setAttribute(
                "aria-pressed",
                String(selectedZone === button.dataset.zone)
            );

        });

        const list = $("restaurantList");

        list.replaceChildren();

        restaurants
            .filter(restaurant => restaurant.zone === selectedZone)
            .forEach(restaurant => {

                const row = createElement("button", "restaurant-row");

                row.type = "button";

                const status = collected.includes(restaurant.code);

                row.append(

                    createElement("span", "", restaurant.name),

                    createElement(
                        "span",
                        "row-code" + (status ? " row-collected" : ""),
                        restaurant.code + (status ? " · ✓" : " · →")
                    )

                );

                row.addEventListener("click", () => {

                    openPage("mapPage");

                    showRestaurant(restaurant.code);

                    const booth = boothButtons.get(restaurant.code);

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

    document.querySelectorAll("[data-zone]").forEach(button => {

        button.addEventListener("click", () => {

            selectedZone = button.dataset.zone;

            renderList();

        });

    });

    // HOME PROGRESS

    function updateHome() {

        const count = collected.length;
        const percent = Math.round(count / TARGET * 100);

        $("heroPercent").textContent = percent + "%";

        $("heroFill").style.width = percent + "%";

        $("heroFill").parentElement.setAttribute(
            "aria-valuenow",
            count
        );

        $("heroStops").textContent =
            count + " / " + TARGET + " Stops";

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

    }

    // YDA REWARD

    function createReward(count) {

        const reward = createElement(
            "div",
            "reward" + (count === TARGET ? " reward-ticket" : "")
        );

        if (count !== TARGET) {

            reward.append(

                createElement("h2", "", "🔒 Reward Locked"),

                createElement(
                    "p",
                    "",
                    "Collect " + (TARGET - count) +
                    " more pickup" +
                    (TARGET - count === 1 ? "" : "s") + "."
                )

            );

            return reward;

        }

        const copy = createElement(
            "button",
            "primary ticket-copy",
            "COPY CODE"
        );

        copy.type = "button";

        copy.addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText("YDA");

                copy.textContent = "✓ COPIED!";

            } catch (_) {

                copy.textContent = "Code: YDA";

            }

        });

        reward.append(

            createElement("p", "", "YDA FOOD FESTIVAL 6"),

            createElement("h2", "", "🎉 ORDER COMPLETE!"),

            createElement("p", "", "3 / 3 Stops Completed"),

            createElement("p", "", "YOUR REWARD CODE"),

            createElement("div", "ticket-code", "YDA"),

            copy,

            createElement("p", "", "Demo Reward · Diner Edition")

        );

        return reward;

    }

    // DELIVERY MISSION

    function renderMission() {

        const count = collected.length;

        const percent = Math.round(count / TARGET * 100);

        const panel = $("missionBox");

        panel.replaceChildren();

        const progressCard = createElement("div", "mission-progress");

        const progressRow = createElement("div", "mission-progress-row");

        const progress = document.createElement("progress");

        progress.max = TARGET;
        progress.value = count;

        progress.setAttribute("aria-label", "Completed pickups");

        progressRow.append(

            createElement(
                "h3",
                "",
                count + " / " + TARGET + " Stops Completed"
            ),

            createElement("strong", "", percent + "%")

        );

        progressCard.append(progressRow, progress);

        panel.append(progressCard);

        for (let i = 0; i < TARGET; i++) {

            const restaurant = byCode.get(collected[i]);

            const card = createElement(
                "div",
                "mission-card" + (restaurant ? " collected" : "")
            );

            const content = createElement("div", "stop-content");

            content.append(

                createElement(
                    "h3",
                    "",
                    restaurant
                        ? restaurant.name
                        : "Choose any restaurant"
                ),

                createElement(
                    "p",
                    "",
                    restaurant
                        ? LABEL[restaurant.zone] +
                            " · Booth " + restaurant.code
                        : "Scan any participating booth"
                )

            );

            card.append(

                createElement(
                    "div",
                    "stop-icon",
                    restaurant ? "✓" : String(i + 1)
                ),

                content,

                createElement(
                    "span",
                    "stop-status",
                    restaurant ? "Collected" : "Pending"
                )

            );

            panel.append(card);

        }

        const actions = createElement("div", "mission-actions");

        const manual = createElement(
            "button",
            "manual-code",
            "Enter Station Code"
        );

        manual.type = "button";
        manual.disabled = count === TARGET;

        manual.addEventListener("click", () => {

            verifyCode(
                prompt("Enter station code (e.g., F03)")
            );

        });

        const reset = createElement(
            "button",
            "secondary",
            "New Mission"
        );

        reset.type = "button";

        reset.addEventListener("click", () => {

            if (
                collected.length &&
                !confirm(
                    "Start a new mission? Your current progress will be reset."
                )
            ) return;

            collected.length = 0;

            saveProgress();

            feedback("");

            render();

        });

        actions.append(manual, reset);

        panel.append(actions, createReward(count));

        $("scanQRButton").disabled =
            count === TARGET || Boolean(scanSession);

    }

    function render() {

        updateHome();
        renderMission();
        updateMap();
        renderList();

    }

    // CELEBRATION

    function celebrateOrder() {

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

            const piece = createElement("div", "order-confetti");

            piece.style.left = Math.random() * 100 + "vw";

            piece.style.background = colors[i % colors.length];

            piece.style.animationDelay = Math.random() + "s";

            document.body.append(piece);

            setTimeout(() => piece.remove(), 4000);

        }

    }

    // QR CAMERA SCANNER

    let scannerLibraryPromise = null;
    let scanSession = null;

    const dialog = $("scannerDialog");

    const scannerButton = $("scanQRButton");

    function loadScannerLibrary() {

        if (typeof window.Html5Qrcode === "function") {
            return Promise.resolve();
        }

        if (!scannerLibraryPromise) {

            scannerLibraryPromise = new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src = SCANNER_URL;
                script.async = true;

                const timer = setTimeout(() => {

                    script.remove();

                    reject(new Error("Scanner library timed out"));

                }, 12000);

                script.onload = () => {

                    clearTimeout(timer);

                    if (typeof window.Html5Qrcode === "function") {
                        resolve();
                    } else {
                        reject(new Error("Scanner library unavailable"));
                    }

                };

                script.onerror = () => {

                    clearTimeout(timer);

                    script.remove();

                    reject(new Error("Scanner library failed to load"));

                };

                document.head.append(script);

            }).catch(error => {

                scannerLibraryPromise = null;

                throw error;

            });

        }

        return scannerLibraryPromise;

    }

    async function closeScanner(session, code = null) {

        if (!session || session.closing) return;

        session.closing = true;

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

            if (session.scanner) {
                session.scanner.clear();
            }

        } catch (_) {}

        if (scanSession === session) {

            scanSession = null;

            $("qrReader").replaceChildren();

            scannerButton.disabled = collected.length === TARGET;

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

        scannerButton.disabled = true;

        feedback("");

        $("scanMessage").textContent =
            "Loading camera scanner…";

        dialog.showModal();

        try {

            await loadScannerLibrary();

            if (session.closing || scanSession !== session) return;

            session.scanner = new window.Html5Qrcode("qrReader");

            $("scanMessage").textContent =
                "Allow camera access to scan.";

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

                    if (
                        session.closing ||
                        scanSession !== session
                    ) return;

                    const code = extractCode(decoded);

                    if (!code) {

                        $("scanMessage").textContent =
                            "Invalid station QR code. Try another.";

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
                    "Camera unavailable. Cancel and use Enter Station Code instead.";

            }

        }

    }

    scannerButton.addEventListener("click", startScanner);

    $("closeScanner").addEventListener("click", () => {

        void closeScanner(scanSession);

    });

    dialog.addEventListener("cancel", event => {

        event.preventDefault();

        void closeScanner(scanSession);

    });

    // INITIALIZE APP

    buildMap();

    render();

    openPage(activePage, false);

    const currentURL = new URL(location.href);

    if (currentURL.searchParams.has("station")) {

        const station = currentURL.searchParams.get("station");

        currentURL.searchParams.delete("station");

        try {

            history.replaceState(null, "", currentURL.href);

        } catch (_) {}

        verifyCode(station);

    }

})();