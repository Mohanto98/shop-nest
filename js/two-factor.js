
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("twoFactorForm");
    const keyInput = document.getElementById("verificationKey");

    const errorMessage =
        document.getElementById("verificationError");

    const successMessage =
        document.getElementById("verificationSuccess");

    const verifyButton =
        document.getElementById("verifyButton");

    // DEMO ONLY: Replace with server-side verification later.
    const ADMIN_VERIFICATION_KEY = "246810";

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const enteredKey = keyInput.value.trim();

        // Hide previous messages
        errorMessage.classList.add("d-none");
        successMessage.classList.add("d-none");

        if (enteredKey === ADMIN_VERIFICATION_KEY) {

            // Valid key
            successMessage.classList.remove("d-none");

            verifyButton.disabled = true;
            verifyButton.innerHTML =
                'Verified <i class="bi bi-check-circle"></i>';

            // Redirect to home page
            setTimeout(function () {
                window.location.href = "index.html";
            }, 1200);

        } else {

            // Invalid key
            errorMessage.classList.remove("d-none");

            keyInput.value = "";
            keyInput.focus();

        }

    });

});
