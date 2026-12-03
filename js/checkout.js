
document.addEventListener("DOMContentLoaded", function () {

    // Demo order total in INR
    const ORDER_TOTAL = 3897;

    // CoinGecko API
    const PRICE_API =
        "https://api.coingecko.com/api/v3/simple/price" +
        "?ids=bitcoin,monero&vs_currencies=inr&include_last_updated_at=true";

    const checkoutForm = document.getElementById("checkoutForm");
    const deliveryAddress = document.getElementById("deliveryAddress");

    const bitcoinRadio = document.getElementById("bitcoin");
    const moneroRadio = document.getElementById("monero");

    const cryptoAmount = document.getElementById("cryptoAmount");
    const conversionFiat = document.getElementById("conversionFiat");
    const conversionStatus = document.getElementById("conversionStatus");

    const placeOrderButton = document.getElementById("placeOrderButton");

    const successPaymentMethod =
        document.getElementById("successPaymentMethod");

    const successCryptoAmount =
        document.getElementById("successCryptoAmount");

    const orderModalElement =
        document.getElementById("orderPlacedModal");

    const orderModal = new bootstrap.Modal(orderModalElement);

    let cryptoRates = {
        BTC: null,
        XMR: null
    };

    let selectedCryptoAmount = null;

    function getSelectedPayment() {
        return bitcoinRadio.checked ? "BTC" : "XMR";
    }

    function formatINR(amount) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2
        }).format(amount);
    }

    function formatCrypto(amount) {
        return amount.toFixed(8);
    }

    function updateCryptoAmount() {

        const payment = getSelectedPayment();
        const rate = cryptoRates[payment];

        conversionFiat.textContent =
            "Order total: " + formatINR(ORDER_TOTAL);

        if (!rate) {
            cryptoAmount.textContent = "Rate unavailable";
            selectedCryptoAmount = null;
            placeOrderButton.disabled = true;
            return;
        }

        const amount = ORDER_TOTAL / rate;

        selectedCryptoAmount = amount;

        cryptoAmount.textContent =
            formatCrypto(amount) + " " + payment;

        conversionStatus.textContent =
            "1 " + payment + " = " + formatINR(rate) +
            " · Exchange estimate only";

        placeOrderButton.disabled = false;
    }

    async function loadCryptoRates() {

        placeOrderButton.disabled = true;

        cryptoAmount.textContent = "Loading exchange rate...";
        conversionStatus.textContent =
            "Fetching current BTC and XMR prices...";

        try {

            const response = await fetch(PRICE_API, {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Unable to fetch cryptocurrency prices.");
            }

            const data = await response.json();

            const bitcoinPrice = Number(data.bitcoin?.inr);
            const moneroPrice = Number(data.monero?.inr);

            if (
                !Number.isFinite(bitcoinPrice) ||
                !Number.isFinite(moneroPrice) ||
                bitcoinPrice <= 0 ||
                moneroPrice <= 0
            ) {
                throw new Error("Invalid cryptocurrency price data.");
            }

            cryptoRates.BTC = bitcoinPrice;
            cryptoRates.XMR = moneroPrice;

            updateCryptoAmount();

        } catch (error) {

            console.error("Crypto price error:", error);

            cryptoAmount.textContent = "Unable to load rate";

            conversionStatus.textContent =
                "Exchange rates could not be loaded. Please refresh the page and try again.";

            placeOrderButton.disabled = true;
        }
    }

    // Change calculation when payment method changes
    bitcoinRadio.addEventListener("change", updateCryptoAmount);
    moneroRadio.addEventListener("change", updateCryptoAmount);

    // Place order
    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!checkoutForm.checkValidity()) {
            checkoutForm.reportValidity();
            return;
        }

        if (!deliveryAddress.value.trim()) {
            deliveryAddress.setCustomValidity(
                "Please enter your complete delivery address."
            );
            deliveryAddress.reportValidity();
            deliveryAddress.setCustomValidity("");
            return;
        }

        if (selectedCryptoAmount === null) {
            alert("Cryptocurrency exchange rate is not available. Please try again.");
            return;
        }

        const payment = getSelectedPayment();

        successPaymentMethod.textContent =
            payment === "BTC" ? "Bitcoin (BTC)" : "Monero (XMR)";

        successCryptoAmount.textContent =
            formatCrypto(selectedCryptoAmount) + " " + payment;

        orderModal.show();

    });

    // Load prices when checkout page opens
    loadCryptoRates();

});
