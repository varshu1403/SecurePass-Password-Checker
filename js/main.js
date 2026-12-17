
document.addEventListener("DOMContentLoaded", () => {

    const menuBtn = document.getElementById("menuBtn");
    const navLinks = document.getElementById("navLinks");
    const themeBtn = document.getElementById("themeBtn");

    if (menuBtn && navLinks) {
        menuBtn.addEventListener("click", () => {
            navLinks.classList.toggle("show");
        });
    }

    // Restore saved theme
    if (localStorage.getItem("securepass-theme") === "dark") {
        document.body.classList.add("dark");
    }

    function updateThemeButton() {
        if (themeBtn) {
            themeBtn.textContent =
                document.body.classList.contains("dark") ? "☀️" : "🌙";
        }
    }

    updateThemeButton();

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark");

            const theme = document.body.classList.contains("dark")
                ? "dark"
                : "light";

            localStorage.setItem("securepass-theme", theme);
            updateThemeButton();
        });
    }

    const currentPage = location.pathname.split("/").pop();

    document.querySelectorAll(".nav-links a").forEach(link => {
        const linkPage = link.getAttribute("href").split("/").pop();

        if (linkPage === currentPage ||
            (currentPage === "" && linkPage === "index.html")) {
            link.classList.add("active");
        }
    });

    document.querySelectorAll(".year").forEach(el => {
        el.textContent = new Date().getFullYear();
    });
});
