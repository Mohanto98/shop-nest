
document.addEventListener("DOMContentLoaded", function () {

    const verificationForm = document.getElementById(
        "registrationVerificationForm"
    );

    const generatedKeyInput = document.getElementById("generatedKey");
    const pastedKeyInput = document.getElementById("pastedKey");

    const copyKeyButton = document.getElementById("copyKeyButton");

    const errorMessage = document.getElementById("verificationError");
    const successMessage = document.getElementById("verificationSuccess");

    const verifyButton = document.getElementById(
        "registrationVerifyButton"
    );

    // Retrieve the key generated during registration
    const generatedKey = sessionStorage.getItem(
        "shopnestRegistrationVerificationKey"
    );

    // Return to registration if no key exists
    if (!generatedKey) {
        window.location.replace("register.html");
        return;
    }

    generatedKeyInput.value = generatedKey;

    // Copy generated key
    copyKeyButton.addEventListener("click", async function () {

        try {
            await navigator.clipboard.writeText(generatedKey);

            copyKeyButton.innerHTML =
                '<i class="bi bi-check-circle"></i> Key copied!';

        } catch (error) {

            generatedKeyInput.select();

            const copied = document.execCommand("copy");

            copyKeyButton.innerHTML = copied
                ? '<i class="bi bi-check-circle"></i> Key copied!'
                : '<i class="bi bi-copy"></i> Select and copy the key';

        }

    });

    // Verify pasted key
    verificationForm.addEventListener("submit", function (event) {

        event.preventDefault();

        errorMessage.classList.add("d-none");
        successMessage.classList.add("d-none");

        const enteredKey = pastedKeyInput.value.trim();

        if (enteredKey !== generatedKey) {

            errorMessage.classList.remove("d-none");
            pastedKeyInput.focus();

            return;
        }

        successMessage.classList.remove("d-none");

        verifyButton.disabled = true;
        verifyButton.innerHTML =
            'Verified <i class="bi bi-check-circle"></i>';

        // Remove the temporary verification key
        sessionStorage.removeItem(
            "shopnestRegistrationVerificationKey"
        );

        setTimeout(function () {
            window.location.href = "login.html";
        }, 1200);

    });

});
