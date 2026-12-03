
document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    const captchaOptions = document.getElementById("captchaOptions");
    const captchaMessage = document.getElementById("captchaMessage");
    const refreshButton = document.getElementById("refreshCaptcha");

    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const passwordMessage = document.getElementById("passwordMessage");

    let correctEmoji = "";
    let captchaVerified = false;
    let registrationInProgress = false;

    const emojiList = [
        "🍎", "🍌", "🍇", "🍉",
        "🍊", "🍓", "🥝", "🍍",
        "🍒", "🥭", "🍋", "🍐"
    ];

    // =========================================
    // SHOW / HIDE PASSWORD
    // =========================================

    function setupPasswordToggle(inputId, buttonId, iconId) {

        const input = document.getElementById(inputId);
        const toggle = document.getElementById(buttonId);
        const icon = document.getElementById(iconId);

        toggle.addEventListener("click", function () {

            if (input.type === "password") {

                input.type = "text";
                icon.classList.replace("bi-eye", "bi-eye-slash");
                toggle.setAttribute("aria-label", "Hide password");

            } else {

                input.type = "password";
                icon.classList.replace("bi-eye-slash", "bi-eye");
                toggle.setAttribute("aria-label", "Show password");

            }

        });
    }

    setupPasswordToggle(
        "password",
        "togglePassword",
        "passwordEyeIcon"
    );

    setupPasswordToggle(
        "confirmPassword",
        "toggleConfirmPassword",
        "confirmPasswordEyeIcon"
    );

    // =========================================
    // PASSWORD MATCH VALIDATION
    // =========================================

    function validatePasswords() {

        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        passwordMessage.textContent = "";
        passwordMessage.className = "password-message";

        confirmPasswordInput.setCustomValidity("");

        if (confirmPassword.length === 0) {
            return false;
        }

        if (password !== confirmPassword) {

            passwordMessage.textContent =
                "Passwords do not match.";

            passwordMessage.classList.add("error");

            confirmPasswordInput.setCustomValidity(
                "Passwords do not match."
            );

            return false;

        }

        passwordMessage.textContent =
            "Passwords match.";

        passwordMessage.classList.add("success");

        return true;
    }

    passwordInput.addEventListener("input", function () {
        if (confirmPasswordInput.value.length > 0) {
            validatePasswords();
        }
    });

    confirmPasswordInput.addEventListener("input", validatePasswords);

    // =========================================
    // CAPTCHA SHUFFLE
    // =========================================

    function shuffleArray(array) {

        const shuffled = [...array];

        for (let i = shuffled.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];

        }

        return shuffled;
    }

    // =========================================
    // GENERATE CAPTCHA
    // =========================================

    function generateCaptcha() {

        captchaOptions.innerHTML = "";

        captchaMessage.textContent = "";
        captchaMessage.className = "captcha-message";

        captchaVerified = false;

        const shuffledEmojis = shuffleArray(emojiList);

        const matchingEmoji = shuffledEmojis[0];

        correctEmoji = shuffledEmojis[1];

        const options = shuffleArray([
            matchingEmoji,
            matchingEmoji,
            matchingEmoji,
            correctEmoji
        ]);

        options.forEach(function (emoji) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "captcha-option";
            button.textContent = emoji;

            button.addEventListener("click", function () {

                if (captchaVerified || registrationInProgress) {
                    return;
                }

                if (emoji === correctEmoji) {

                    captchaVerified = true;

                    captchaMessage.textContent =
                        "Correct! CAPTCHA verified. Click Create account to continue.";

                    captchaMessage.classList.add("success");

                    button.classList.add("captcha-correct");

                } else {

                    captchaMessage.textContent =
                        "Incorrect selection. Please try again.";

                    captchaMessage.classList.add("error");

                    button.classList.add("captcha-incorrect");

                    setTimeout(generateCaptcha, 800);

                }

            });

            captchaOptions.appendChild(button);

        });
    }

    // =========================================
    // REFRESH CAPTCHA
    // =========================================

    refreshButton.addEventListener("click", function () {

        if (registrationInProgress) return;

        generateCaptcha();

    });

    // =========================================
    // CREATE ACCOUNT
    // =========================================

    registerForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (registrationInProgress) return;

        // Validate required fields
        if (!registerForm.checkValidity()) {

            registerForm.reportValidity();
            return;

        }

        // Validate password match
        if (!validatePasswords()) {

            confirmPasswordInput.reportValidity();
            return;

        }

        // Validate CAPTCHA
        if (!captchaVerified) {

            captchaMessage.textContent =
                "Please complete the CAPTCHA before creating your account.";

            captchaMessage.className = "captcha-message error";

            return;

        }

        registrationInProgress = true;

        // Frontend demonstration only
        // Generate a random verification key for this demo
        const randomBytes = new Uint8Array(24);
        crypto.getRandomValues(randomBytes);

        const verificationKey = "SN-" +
            Array.from(randomBytes)
                .map(byte => byte.toString(16).padStart(2, "0"))
                .join("")
                .toUpperCase();

        // Temporarily store the key for the verification page
        sessionStorage.setItem(
            "shopnestRegistrationVerificationKey",
            verificationKey
        );

        // Open registration verification page
        window.location.href = "registration-verification.html";

    });

    // Initial CAPTCHA
    generateCaptcha();

});
