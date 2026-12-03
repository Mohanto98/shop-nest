
document.addEventListener("DOMContentLoaded", function () {

    const cartItemsContainer = document.getElementById("cartPageItems");
    const emptyCart = document.getElementById("cartPageEmpty");
    const cartSummary = document.getElementById("cartSummary");

    const subtotalElement = document.getElementById("cartPageSubtotal");
    const deliveryElement = document.getElementById("cartPageDelivery");
    const totalElement = document.getElementById("cartPageTotal");
    const itemCountElement = document.getElementById("cartItemCount");
    const checkoutButton = document.getElementById("checkoutButton");

    const DELIVERY_CHARGE = 99;

    function formatPrice(price) {
        return "₹" + Number(price).toLocaleString("en-IN");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function renderCartPage() {

        const items = window.getCartItems();

        const totalQuantity = items.reduce(
            (total, item) => total + Number(item.quantity || 0), 0
        );

        const subtotal = window.getCartSubtotal();
        const delivery = items.length > 0 ? DELIVERY_CHARGE : 0;
        const total = subtotal + delivery;

        itemCountElement.textContent =
            `${totalQuantity} item${totalQuantity === 1 ? "" : "s"} in your cart`;

        if (items.length === 0) {

            cartItemsContainer.innerHTML = "";
            emptyCart.style.display = "block";
            cartSummary.style.display = "none";

            return;
        }

        emptyCart.style.display = "none";
        cartSummary.style.display = "block";

        cartItemsContainer.innerHTML = items.map(item => {

            const quantity = Number(item.quantity || 1);
            const unitPrice = Number(item.unitPrice || 0);
            const itemTotal = quantity * unitPrice;

            return `
                <div class="cart-product-card">

                    <div class="cart-product-image">
                        <img
                            src="${escapeHTML(item.image || "images/product/placeholder.jpg")}"
                            alt="${escapeHTML(item.name)}"
                            onerror="this.src='images/product/placeholder.jpg'">
                    </div>

                    <div class="cart-product-details">

                        <div class="cart-product-info">
                            <h5>${escapeHTML(item.name)}</h5>
                            <p class="muted mb-2">Price per item: ${formatPrice(unitPrice)}</p>
                            <strong class="cart-product-price">${formatPrice(itemTotal)}</strong>
                        </div>

                        <div class="cart-product-actions">

                            <div class="cart-quantity-control">
                                <label for="quantity-${escapeHTML(item.id)}">Quantity</label>

                                <input
                                    type="number"
                                    id="quantity-${escapeHTML(item.id)}"
                                    class="form-control cart-quantity-input"
                                    data-quantity-id="${escapeHTML(item.id)}"
                                    value="${quantity}"
                                    min="1"
                                    max="100">
                            </div>

                            <button
                                type="button"
                                class="cart-remove-button"
                                data-remove-id="${escapeHTML(item.id)}">

                                <i class="bi bi-trash"></i>
                                Remove
                            </button>

                        </div>

                    </div>

                </div>
            `;
        }).join("");

        subtotalElement.textContent = formatPrice(subtotal);
        deliveryElement.textContent = formatPrice(delivery);
        totalElement.textContent = formatPrice(total);
    }

    // Quantity update
    cartItemsContainer.addEventListener("change", function (event) {

        const quantityInput = event.target.closest("[data-quantity-id]");

        if (!quantityInput) return;

        const productId = quantityInput.dataset.quantityId;
        const quantity = Math.min(100, Math.max(1, Number(quantityInput.value) || 1));

        window.updateCartItemQuantity(productId, quantity);

        renderCartPage();
    });

    // Remove product
    cartItemsContainer.addEventListener("click", function (event) {

        const removeButton = event.target.closest("[data-remove-id]");

        if (!removeButton) return;

        const productId = removeButton.dataset.removeId;

        window.removeCartItem(productId);

        renderCartPage();
    });

    // Re-render when another tab updates the cart
    window.addEventListener("storage", function (event) {

        if (event.key === "shopnest_cart") {
            renderCartPage();
        }
    });

    // Initial rendering
    renderCartPage();

});
