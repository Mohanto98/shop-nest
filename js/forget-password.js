
document.addEventListener("DOMContentLoaded", function () {

    // Demo credentials - replace with backend validation later
    const DEMO_USERNAME = "shopnest";
    const DEMO_RECOVERY_KEY = "SN-RESET-246810";

    const recoveryForm = document.getElementById("recoveryForm");
    const passwordChangeForm = document.getElementById("passwordChangeForm");

    const usernameInput = document.getElementById("username");
    const recoveryKeyInput = document.getElementById("recoveryKey");

    const captchaOptions = document.getElementById("captchaOptions");
    const captchaMessage = document.getElementById("captchaMessage");
    const refreshCaptchaButton = document.getElementById("refreshCaptcha");

    const recoveryError = document.getElementById("recoveryError");

    const newPasswordInput = document.getElementById("newPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const passwordError = document.getElementById("passwordError");
    const passwordSuccess = document.getElementById("passwordSuccess");

    const verifyButton = document.getElementById("verifyRecoveryButton");
    const changePasswordButton = document.getElementById("changePasswordButton");

    let correctEmoji = "";
    let captchaVerified = false;
    let accountVerified = false;

    const emojiList = [
        "🍎", "🍌", "🍇", "🍉",
        "🍊", "🍓", "🥝", "🍍",
        "🍒", "🥭", "🍋", "🍐"
    ];

    // Shuffle array
    function shuffleArray(array) {
        const shuffled = [...array];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        return shuffled;
    }

    // Generate CAPTCHA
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

                if (captchaVerified) {
                    return;
                }

                if (emoji === correctEmoji) {

                    captchaVerified = true;

                    captchaMessage.textContent =
                        "Correct! CAPTCHA verified. Click Submit to continue.";

                    captchaMessage.classList.add("success");

                    button.classList.add("captcha-correct");

                    // Disable all CAPTCHA options after success
                    captchaOptions.querySelectorAll("button").forEach(function (item) {
                        item.disabled = true;
                    });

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

    // Refresh CAPTCHA
    refreshCaptchaButton.addEventListener("click", function () {
        generateCaptcha();
    });

    // Step 1: Verify username, recovery key and CAPTCHA
    recoveryForm.addEventListener("submit", function (event) {

        event.preventDefault();

        recoveryError.classList.add("d-none");

        if (!recoveryForm.checkValidity()) {
            recoveryForm.reportValidity();
            return;
        }

        if (!captchaVerified) {
            recoveryError.textContent =
                "Please complete the CAPTCHA before submitting.";

            recoveryError.classList.remove("d-none");
            return;
        }

        const enteredUsername = usernameInput.value.trim();
        const enteredKey = recoveryKeyInput.value.trim();

        if (
            enteredUsername.toLowerCase() !== DEMO_USERNAME.toLowerCase() ||
            enteredKey !== DEMO_RECOVERY_KEY
        ) {
            recoveryError.textContent =
                "Invalid username or recovery key. Please check your details.";

            recoveryError.classList.remove("d-none");

            generateCaptcha();
            return;
        }

        // Account verification successful
        accountVerified = true;

        recoveryForm.classList.add("d-none");
        passwordChangeForm.classList.remove("d-none");

        // Focus on new password field
        newPasswordInput.focus();
    });

    // Step 2: Change password
    passwordChangeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        passwordError.classList.add("d-none");
        passwordSuccess.classList.add("d-none");

        if (!accountVerified) {
            passwordError.textContent =
                "Please verify your account before changing the password.";

            passwordError.classList.remove("d-none");
            return;
        }

        if (!passwordChangeForm.checkValidity()) {
            passwordChangeForm.reportValidity();
            return;
        }

        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (newPassword.length < 8) {
            passwordError.textContent =
                "Password must contain at least 8 characters.";

            passwordError.classList.remove("d-none");
            return;
        }

        if (newPassword !== confirmPassword) {
            passwordError.textContent =
                "New password and confirm password do not match.";

            passwordError.classList.remove("d-none");

            confirmPasswordInput.focus();
            return;
        }

        // Demo success only - no password is saved
        changePasswordButton.disabled = true;
        changePasswordButton.innerHTML =
            'Password Changed <i class="bi bi-check-circle"></i>';

        passwordSuccess.textContent =
            "Password validation successful. Connect the backend to save your new password.";

        passwordSuccess.classList.remove("d-none");
    });


    // Password visibility toggle
    function setupPasswordToggle(inputId, buttonId, iconId) {

        const passwordInput = document.getElementById(inputId);
        const toggleButton = document.getElementById(buttonId);
        const eyeIcon = document.getElementById(iconId);

        toggleButton.addEventListener("click", function () {

            if (passwordInput.type === "password") {
                passwordInput.type = "text";

                eyeIcon.classList.replace("bi-eye", "bi-eye-slash");
                toggleButton.setAttribute("aria-label", "Hide password");

            } else {
                passwordInput.type = "password";

                eyeIcon.classList.replace("bi-eye-slash", "bi-eye");
                toggleButton.setAttribute("aria-label", "Show password");
            }
        });
    }

    setupPasswordToggle(
        "newPassword",
        "toggleNewPassword",
        "newPasswordEyeIcon"
    );

    setupPasswordToggle(
        "confirmPassword",
        "toggleConfirmPassword",
        "confirmPasswordEyeIcon"
    );


    // Generate CAPTCHA when page loads
    generateCaptcha();

});
