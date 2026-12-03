
document.addEventListener("DOMContentLoaded", function () {

    // Demo news data
    // Later, this data can come from Spring Boot APIs.

    const newsData = [
        {
            id: 1,
            category: "Announcements",
            title: "Welcome to ShopNest!",
            date: "2026-12-01",
            icon: "bi-megaphone",
            background: "linear-gradient(135deg, #164e63, #075985)",
            shortDescription: "Welcome to ShopNest, your destination for a convenient and enjoyable online shopping experience.",
            fullDescription: "We are excited to welcome you to ShopNest! Our goal is to make online shopping simple, convenient and enjoyable. Explore different product categories, discover exciting deals and enjoy a smooth shopping experience.",
            featured: true
        },
        {
            id: 2,
            category: "Offers",
            title: "Exciting Shopping Offers",
            date: "2026-12-01",
            icon: "bi-tags",
            background: "linear-gradient(135deg, #7c2d12, #c2410c)",
            shortDescription: "Explore exciting shopping offers across selected product categories.",
            fullDescription: "ShopNest is preparing exciting shopping offers across selected product categories. Keep checking our Offers section for discounts, special deals and limited-period promotions.",
            featured: false
        },
        {
            id: 3,
            category: "Products",
            title: "Discover New Products",
            date: "2026-11-28",
            icon: "bi-box-seam",
            background: "linear-gradient(135deg, #3730a3, #4338ca)",
            shortDescription: "Discover new products and explore more choices across our shopping categories.",
            fullDescription: "We are continuously working to expand our product collection. Explore electronics, clothing, grocery and other categories to discover products that match your needs.",
            featured: false
        },
        {
            id: 4,
            category: "Updates",
            title: "Improved Shopping Experience",
            date: "2026-11-25",
            icon: "bi-arrow-repeat",
            background: "linear-gradient(135deg, #065f46, #059669)",
            shortDescription: "We are working to make your shopping experience smoother and easier.",
            fullDescription: "ShopNest is continuously improving its shopping experience. We are working on better navigation, easier product discovery and a more convenient checkout experience.",
            featured: false
        },
        {
            id: 5,
            category: "Announcements",
            title: "Customer Support Updates",
            date: "2026-11-20",
            icon: "bi-headset",
            background: "linear-gradient(135deg, #7e22ce, #9333ea)",
            shortDescription: "You can use our Support section to raise queries and track your requests.",
            fullDescription: "Need assistance? Visit the Support section to raise a query and track your previous support tickets. Our support experience is designed to help customers find assistance more easily.",
            featured: false
        },
        {
            id: 6,
            category: "Offers",
            title: "Referral Rewards Coming Soon",
            date: "2026-11-18",
            icon: "bi-gift",
            background: "linear-gradient(135deg, #9f1239, #e11d48)",
            shortDescription: "Invite friends to ShopNest and look forward to exciting referral rewards.",
            fullDescription: "We are preparing a referral rewards experience where customers can invite friends and earn cashback on eligible purchases. Visit the Invite Friends page for more information when the program becomes available.",
            featured: false
        }
    ];

    const newsContainer = document.getElementById("newsContainer");
    const featuredContainer = document.getElementById("featuredNews");
    const emptyState = document.getElementById("newsEmptyState");
    const newsFilters = document.getElementById("newsFilters");

    const modalElement = document.getElementById("newsDetailsModal");
    const newsModal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const modalTitle = document.getElementById("newsModalTitle");
    const modalBody = document.getElementById("newsModalBody");

    let selectedCategory = "All";


    // Format date
    function formatDate(dateString) {
        const date = new Date(dateString + "T00:00:00");

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // Display featured news
    function renderFeaturedNews() {

        const featured = newsData.find(news => news.featured);

        if (!featured) {
            featuredContainer.innerHTML = "";
            return;
        }

        featuredContainer.innerHTML = `
            <div class="featured-news-card">

                <div class="featured-news-visual"
                     style="background: ${featured.background}">

                    <i class="bi ${featured.icon}"></i>

                </div>

                <div class="featured-news-content">

                    <span class="news-category">
                        ${featured.category}
                    </span>

                    <h3>${featured.title}</h3>

                    <p>${featured.shortDescription}</p>

                    <div class="news-date">
                        <i class="bi bi-calendar3"></i>
                        ${formatDate(featured.date)}
                    </div>

                    <button class="news-read-button"
                            type="button"
                            data-news-id="${featured.id}">

                        Read Full Story
                        <i class="bi bi-arrow-right"></i>

                    </button>

                </div>

            </div>
        `;
    }


    // Display news cards
    function renderNews() {

        const filteredNews = newsData.filter(news => {

            if (selectedCategory === "All") {
                return true;
            }

            return news.category === selectedCategory;

        });

        if (filteredNews.length === 0) {
            newsContainer.innerHTML = "";
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;

        newsContainer.innerHTML = filteredNews.map(news => `

            <div class="col-md-6 col-lg-4">

                <article class="news-card">

                    <div class="news-card-visual"
                         style="background: ${news.background}">

                        <i class="bi ${news.icon}"></i>

                    </div>

                    <div class="news-card-body">

                        <span class="news-category">
                            ${news.category}
                        </span>

                        <h4>${news.title}</h4>

                        <p>${news.shortDescription}</p>

                        <div class="news-card-footer">

                            <span class="news-date">
                                <i class="bi bi-calendar3"></i>
                                ${formatDate(news.date)}
                            </span>

                            <button class="news-read-button"
                                    type="button"
                                    data-news-id="${news.id}">

                                Read More
                                <i class="bi bi-arrow-right"></i>

                            </button>

                        </div>

                    </div>

                </article>

            </div>

        `).join("");
    }


    // Filter news by category
    newsFilters.addEventListener("click", function (event) {

        const filterButton = event.target.closest(".news-filter");

        if (!filterButton) {
            return;
        }

        selectedCategory = filterButton.dataset.category;

        document.querySelectorAll(".news-filter").forEach(button => {
            button.classList.remove("active");
        });

        filterButton.classList.add("active");

        renderNews();
    });


    // Open full news details
    document.addEventListener("click", function (event) {

        const readButton = event.target.closest("[data-news-id]");

        if (!readButton) {
            return;
        }

        const newsId = Number(readButton.dataset.newsId);

        const selectedNews = newsData.find(news => news.id === newsId);

        if (!selectedNews) {
            return;
        }

        modalTitle.textContent = selectedNews.title;

        modalBody.innerHTML = `
            <span class="news-category">
                ${selectedNews.category}
            </span>

            <div class="news-date mt-3">
                <i class="bi bi-calendar3"></i>
                ${formatDate(selectedNews.date)}
            </div>

            <p>${selectedNews.fullDescription}</p>
        `;

        newsModal.show();
    });


    // Initial rendering
    renderFeaturedNews();
    renderNews();

});
