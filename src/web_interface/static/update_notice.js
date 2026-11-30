// A new version of PhotoMigrator on the server (as in MeetGo, BodyLens and Mam-IA): /version.json is compared with the
// build the page was loaded with (window.PM_BUILD, put in by the server).
// - While the page is in use it never reloads by itself: it checks every minute (while visible) and when the window
//   gets the focus or the connection back, and a notice offers Reload or Later.
// - When the page comes back to the foreground (visibilitychange, or pageshow from the back-forward cache) it reloads by
//   itself if there is a new version and nothing is being typed; otherwise the notice stays.
// - No check when the page loads (it is already the newest), so there are never two reloads.
// The forms keep their values on the server, and running jobs go on in the server, so a reload loses nothing.
(function () {
    "use strict";

    const POLL_MS = 60000;
    const loaded = () => String(window.PM_BUILD || "");
    let dismissed = "";

    async function served() {
        try {
            const response = await fetch(`/version.json?t=${Date.now()}`, {cache: "no-store", credentials: "same-origin"});
            if (!response.ok) return "";
            return String((await response.json()).build || "");
        } catch (error) {
            return "";  // Offline or restarting: next time.
        }
    }

    // Someone is typing (a field has the focus) or a dialog is open: never reload under them.
    function busy() {
        const active = document.activeElement;
        if (active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)) return true;
        return Boolean(document.querySelector("dialog[open]"));
    }

    function notice(build) {
        if (build === dismissed || document.getElementById("update-notice")) return;
        const box = document.createElement("div");
        box.id = "update-notice";
        box.className = "update-notice";
        box.setAttribute("role", "alert");

        const text = document.createElement("div");
        text.className = "update-notice__text";
        const title = document.createElement("strong");
        title.textContent = "PhotoMigrator has been updated.";
        const detail = document.createElement("span");
        detail.textContent = "Reload the page to get the latest changes.";
        text.append(title, detail);

        const reloadButton = document.createElement("button");
        reloadButton.type = "button";
        reloadButton.className = "run-btn run-btn--primary update-notice__reload";
        reloadButton.textContent = "Reload";
        reloadButton.addEventListener("click", () => location.reload());

        const laterButton = document.createElement("button");
        laterButton.type = "button";
        laterButton.className = "update-notice__later";
        laterButton.textContent = "Later";
        laterButton.addEventListener("click", () => {
            dismissed = build;
            box.remove();
        });

        box.append(text, reloadButton, laterButton);
        document.body.appendChild(box);
    }

    async function check() {
        if (document.hidden) return;
        const build = await served();
        if (build && build !== loaded()) notice(build);
    }

    async function back() {
        const build = await served();
        if (!build || build === loaded()) return;
        if (busy()) notice(build);
        else location.reload();
    }

    if (!loaded()) return;
    setInterval(check, POLL_MS);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") back();
    });
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) back();
    });
})();
