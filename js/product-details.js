
document.addEventListener("DOMContentLoaded", function () {

    // Product information
    const product = {
        id: "wireless-headphones",
        name: "Wireless Headphones",
        image: "images/product/headphone-1.jpg",
        originalPrice: 3499
    };

    // Bulk pricing configuration
    const pricingTiers = [
        { min: 1, max: 4, price: 2499 },
        { min: 5, max: 9, price: 2299 },
        { min: 10, max: 100, price: 2099 }
    ];

    // Elements
    const quantityInput = document.getElementById("quantity");
    const decreaseButton = document.getElementById("decreaseQuantity");
    const increaseButton = document.getElementById("increaseQuantity");

    const bulkOptions = document.querySelectorAll(".bulk-pricing-option");

    const currentPriceElement = document.getElementById("currentProductPrice");
    const totalPriceElement = document.getElementById("productTotalPrice");
    const selectedTierText = document.getElementById("selectedTierText");

    const wishlistButton = document.getElementById("wishlistButton");
    const wishlistIcon = document.getElementById("wishlistIcon");

    const addToCartButton = document.getElementById("addToCartButton");
    const buyNowButton = document.getElementById("buyNowButton");

    let selectedTier = pricingTiers[0];

    const formatPrice = price =>
        "₹" + Number(price).toLocaleString("en-IN");

    function getTierForQuantity(quantity) {
        return pricingTiers.find(tier =>
            quantity >= tier.min && quantity <= tier.max
        ) || pricingTiers[pricingTiers.length - 1];
    }

    function updateProductDisplay() {
        const quantity = Number(quantityInput.value);
        selectedTier = getTierForQuantity(quantity);

        const unitPrice = selectedTier.price;
        const totalPrice = unitPrice * quantity;

        // Update displayed price
        currentPriceElement.textContent = formatPrice(unitPrice);
        totalPriceElement.textContent = "Total: " + formatPrice(totalPrice);

        selectedTierText.textContent =
            `Bulk price · ${quantity} ${quantity === 1 ? "item" : "items"}`;

        // Update selected bulk option
        bulkOptions.forEach(option => {
            const isSelected =
                Number(option.dataset.min) === selectedTier.min;

            option.classList.toggle("active", isSelected);
            option.setAttribute("aria-pressed", String(isSelected));
        });
    }

    function setQuantity(quantity) {
        let safeQuantity = Number(quantity);

        if (!Number.isFinite(safeQuantity)) {
            safeQuantity = 1;
        }

        safeQuantity = Math.max(1, Math.min(100, Math.floor(safeQuantity)));

        quantityInput.value = safeQuantity;
        updateProductDisplay();
    }

    // Bulk pricing selection
    bulkOptions.forEach(option => {
        option.addEventListener("click", function () {
            const minimumQuantity = Number(this.dataset.min);
            setQuantity(minimumQuantity);
        });
    });

    // Decrease quantity
    decreaseButton.addEventListener("click", function () {
        setQuantity(Number(quantityInput.value) - 1);
    });

    // Increase quantity
    increaseButton.addEventListener("click", function () {
        setQuantity(Number(quantityInput.value) + 1);
    });

    // Manual quantity input
    quantityInput.addEventListener("input", function () {
        if (this.value === "") return;

        const quantity = Number(this.value);

        if (Number.isFinite(quantity) && quantity >= 1 && quantity <= 100) {
            updateProductDisplay();
        }
    });

    quantityInput.addEventListener("change", function () {
        setQuantity(this.value);
    });

    // Add to cart
    addToCartButton.addEventListener("click", function () {
        const quantity = Number(quantityInput.value);
        const tier = getTierForQuantity(quantity);

        const cartProduct = {
            ...product,
            quantity: quantity,
            unitPrice: tier.price
        };

        if (typeof window.addProductToCart !== "function") {
            alert("Cart is not ready. Please refresh the page and try again.");
            return;
        }

        window.addProductToCart(cartProduct);

        // Open the cart drawer
        const cartDrawerElement = document.getElementById("cartDrawer");

        if (cartDrawerElement && window.bootstrap) {
            const drawer = bootstrap.Offcanvas.getOrCreateInstance(cartDrawerElement);
            drawer.show();
        }
    });

    // Buy Now
    buyNowButton.addEventListener("click", function () {
        const quantity = Number(quantityInput.value);
        const tier = getTierForQuantity(quantity);

        if (typeof window.addProductToCart !== "function") {
            alert("Cart is not ready. Please refresh the page and try again.");
            return;
        }

        window.addProductToCart({
            ...product,
            quantity: quantity,
            unitPrice: tier.price
        });

        window.location.href = "checkout.html";
    });

    // Favourites
    const FAVOURITES_KEY = "shopnest_favourites";

    function getFavourites() {
        return JSON.parse(localStorage.getItem(FAVOURITES_KEY) || "[]");
    }

    function isFavourite() {
        return getFavourites().some(item => item.id === product.id);
    }

    function updateWishlistDisplay() {
        const favourite = isFavourite();

        wishlistButton.classList.toggle("favourite-active", favourite);
        wishlistButton.setAttribute("aria-pressed", String(favourite));

        wishlistButton.setAttribute(
            "aria-label",
            favourite ? "Remove from favourites" : "Add to favourites"
        );

        wishlistIcon.className = favourite
            ? "bi bi-heart-fill"
            : "bi bi-heart";
    }

    wishlistButton.addEventListener("click", function () {
        let favourites = getFavourites();

        if (isFavourite()) {
            favourites = favourites.filter(item => item.id !== product.id);
        } else {
            favourites.push({
                id: product.id,
                name: product.name,
                image: product.image,
                price: Number(quantityInput.value) * selectedTier.price
            });
        }

        localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));

        updateWishlistDisplay();
    });

    // Initial display
    updateProductDisplay();
    updateWishlistDisplay();

});
