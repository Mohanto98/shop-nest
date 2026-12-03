
const CART_STORAGE_KEY = "shopnest_cart";

function getCartItems() {
    try {
        return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    } catch (error) {
        console.error("Unable to read cart:", error);
        return [];
    }
}

function saveCartItems(items) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN");
}

function escapeCartText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getUnitPriceForQuantity(quantity) {
    if (quantity >= 10) return 2099;
    if (quantity >= 5) return 2299;
    return 2499;
}

function getCartQuantity(items = getCartItems()) {
    return items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );
}

function getCartSubtotal(items = getCartItems()) {
    return items.reduce(
        (total, item) =>
            total + Number(item.quantity || 0) * Number(item.unitPrice || 0),
        0
    );
}

// Add product to the shared cart
function addProductToCart(product) {
    const items = getCartItems();

    const existingItem = items.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += Number(product.quantity);

        existingItem.unitPrice = getUnitPriceForQuantity(
            existingItem.quantity
        );

        existingItem.totalPrice =
            existingItem.quantity * existingItem.unitPrice;

    } else {
        const quantity = Number(product.quantity);
        const unitPrice = getUnitPriceForQuantity(quantity);

        items.push({
            ...product,
            quantity,
            unitPrice,
            totalPrice: quantity * unitPrice
        });
    }

    saveCartItems(items);
    renderCartDrawer();

    return items;
}

function updateCartItemQuantity(productId, quantity) {
    const items = getCartItems();
    const item = items.find(item => item.id === productId);

    if (!item) return;

    quantity = Math.max(1, Number(quantity) || 1);

    item.quantity = quantity;
    item.unitPrice = getUnitPriceForQuantity(quantity);
    item.totalPrice = quantity * item.unitPrice;

    saveCartItems(items);
    renderCartDrawer();

    return items;
}

// Remove product from cart
function removeCartItem(productId) {
    const items = getCartItems().filter(
        item => item.id !== productId
    );

    saveCartItems(items);
    renderCartDrawer();
}

// Render navbar count and cart drawer
function renderCartDrawer() {
    const items = getCartItems();

    const countElement = document.getElementById("navbarCartCount");
    const itemsContainer = document.getElementById("cartDrawerItems");
    const emptyState = document.getElementById("cartDrawerEmpty");
    const footer = document.getElementById("cartDrawerFooter");
    const subtotalElement = document.getElementById("cartDrawerSubtotal");

    // Update navbar cart count
    if (countElement) {
        countElement.textContent = getCartQuantity(items);
    }

    // The shared navbar may not have loaded yet
    if (!itemsContainer) {
        return;
    }

    // Empty cart
    if (items.length === 0) {
        itemsContainer.innerHTML = "";

        if (emptyState) emptyState.style.display = "block";
        if (footer) footer.style.display = "none";

        if (subtotalElement) {
            subtotalElement.textContent = formatPrice(0);
        }

        return;
    }

    // Cart contains products
    if (emptyState) emptyState.style.display = "none";
    if (footer) footer.style.display = "block";

    itemsContainer.innerHTML = items.map(item => `
        <div class="cart-drawer-item">

            <div class="cart-drawer-image">
                <img
                    src="${escapeCartText(item.image)}"
                    alt="${escapeCartText(item.name)}"
                >
            </div>

            <div class="cart-drawer-product">

                <h6>${escapeCartText(item.name)}</h6>

                <p>
                    ${Number(item.quantity)} × ${formatPrice(item.unitPrice)}
                </p>

                <strong>
                    ${formatPrice(item.quantity * item.unitPrice)}
                </strong>

            </div>

            <button
                type="button"
                class="cart-remove-button"
                data-remove-id="${escapeCartText(item.id)}"
                aria-label="Remove ${escapeCartText(item.name)}">

                <i class="bi bi-trash"></i>

            </button>

        </div>
    `).join("");

    if (subtotalElement) {
        subtotalElement.textContent = formatPrice(getCartSubtotal(items));
    }
}

// Remove button event
document.addEventListener("click", function(event) {
    const removeButton = event.target.closest("[data-remove-id]");

    if (!removeButton) return;

    removeCartItem(removeButton.dataset.removeId);
});

// Navbar has finished loading
document.addEventListener("shopnest:components-loaded", function() {
    renderCartDrawer();
});

// Refresh cart if another browser tab changes localStorage
window.addEventListener("storage", function(event) {
    if (event.key === CART_STORAGE_KEY) {
        renderCartDrawer();
    }
});

// Expose functions for product and cart pages
window.addProductToCart = addProductToCart;
window.removeCartItem = removeCartItem;
window.renderCartDrawer = renderCartDrawer;
window.getCartItems = getCartItems;
window.getCartSubtotal = getCartSubtotal;

window.updateCartItemQuantity = updateCartItemQuantity;

// Initial rendering
document.addEventListener("DOMContentLoaded", renderCartDrawer);


