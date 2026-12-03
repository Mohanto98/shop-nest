
document.addEventListener("DOMContentLoaded", function () {

    const categoryButtons = document.querySelectorAll(".category-filter");
    const productCards = document.querySelectorAll(".home-product-item");

    const resultText = document.getElementById("productResultText");
    const emptyMessage = document.getElementById("emptyCategoryMessage");
    const showAllButton = document.getElementById("showAllProducts");

    function filterProducts(selectedCategory) {

        let visibleCount = 0;

        productCards.forEach(card => {

            const productCategory = card.dataset.category;

            const shouldShow =
                selectedCategory === "all" ||
                productCategory === selectedCategory;

            card.style.display = shouldShow ? "" : "none";

            if (shouldShow) {
                visibleCount++;
            }

        });

        // Update result text
        if (resultText) {

            if (selectedCategory === "all") {
                resultText.textContent = `Showing all ${visibleCount} products`;
            } else {
                const categoryName = selectedCategory.charAt(0).toUpperCase()
                    + selectedCategory.slice(1);

                resultText.textContent =
                    `Showing ${visibleCount} ${categoryName} products`;
            }

        }

        // Show empty state if category has no products
        if (emptyMessage) {
            emptyMessage.style.display =
                visibleCount === 0 ? "block" : "none";
        }

    }

    // Category button click
    categoryButtons.forEach(button => {

        button.addEventListener("click", function () {

            categoryButtons.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

            const selectedCategory = this.dataset.category;

            filterProducts(selectedCategory);

        });

    });

    // Show all products button
    if (showAllButton) {

        showAllButton.addEventListener("click", function () {

            const allButton = document.querySelector(
                '.category-filter[data-category="all"]'
            );

            if (allButton) {
                allButton.click();
            }

        });

    }

    // Initially show all products
    filterProducts("all");

});
