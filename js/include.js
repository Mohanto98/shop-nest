
document.addEventListener("DOMContentLoaded", async function () {

    async function loadComponent(placeholderId, filePath) {
        const placeholder = document.getElementById(placeholderId);

        if (!placeholder) {
            console.warn(`Placeholder not found: #${placeholderId}`);
            return;
        }

        try {
            const response = await fetch(filePath);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            placeholder.innerHTML = await response.text();

            console.log(`${filePath} loaded successfully.`);

        } catch (error) {
            console.error(`Failed to load ${filePath}:`, error);
        }
    }

    await Promise.all([
        loadComponent("navbar-placeholder", "component/navbar.html"),
        loadComponent("footer-placeholder", "component/footer.html")
    ]);

      // Highlight current page
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll("[data-page]").forEach(link => {
        if (link.dataset.page === currentPage) {
            link.classList.add("active");
        }
    });

    // Notify other JavaScript files that navbar is ready
    document.dispatchEvent(new Event("shopnest:components-loaded"));

    

});

//document.dispatchEvent(new Event("shopnest:components-loaded"));
