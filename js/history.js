
document.addEventListener("DOMContentLoaded", () => {

    const table = document.getElementById("historyTable");

    function getHistory() {
        try {
            const data = JSON.parse(
                localStorage.getItem("securepass-history") || "[]"
            );

            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function renderHistory() {
        const history = getHistory();

        document.getElementById("totalCount").textContent =
            history.length;

        const strong = history.filter(item =>
            item.strength === "Strong"
        ).length;

        document.getElementById("strongCount").textContent = strong;

        const average = history.length
            ? Math.round(
                history.reduce((sum, item) => sum + item.score, 0)
                / history.length
            )
            : 0;

        document.getElementById("averageScore").textContent =
            average + "/100";

        if (history.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-state">
                        No analysis records available.
                        <br><br>
                        <a href="checker.html" class="btn btn-primary">
                            Analyze Password
                        </a>
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = history.map((item, index) => {

            let badge = "pill-weak";

            if (item.strength === "Strong") {
                badge = "pill-strong";
            } else if (item.strength === "Medium") {
                badge = "pill-medium";
            }

            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHTML(item.date)}</td>
                    <td>
                        <span class="pill ${badge}">
                            ${escapeHTML(item.strength)}
                        </span>
                    </td>
                    <td>${Number(item.score)}/100</td>
                </tr>
            `;
        }).join("");
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    document.getElementById("clearHistory").addEventListener("click", () => {

        if (getHistory().length === 0) {
            alert("There is no history to clear.");
            return;
        }

        if (confirm("Are you sure you want to clear all history?")) {
            localStorage.removeItem("securepass-history");
            renderHistory();
        }
    });

    renderHistory();
});
