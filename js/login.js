
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const captchaOptions = document.getElementById("captchaOptions");
    const captchaMessage = document.getElementById("captchaMessage");
    const refreshButton = document.getElementById("refreshCaptcha");
    const twoFactorSwitch = document.getElementById("enableTwoFactor");

    // Password elements
    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");
    const passwordEyeIcon = document.getElementById("passwordEyeIcon");

    let correctEmoji = "";
    let captchaVerified = false;
    let redirectInProgress = false;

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

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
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

                if (captchaVerified || redirectInProgress) {
                    return;
                }

                if (emoji === correctEmoji) {

                    captchaVerified = true;

                    captchaMessage.textContent =
                        "Correct! CAPTCHA verified. Click Sign in to continue.";

                    captchaMessage.classList.add("success");

                    button.classList.add("captcha-correct");

                } else {

                    captchaMessage.textContent =
                        "Incorrect selection. Please try again.";

                    captchaMessage.classList.add("error");

                    setTimeout(generateCaptcha, 800);
                }

            });

            captchaOptions.appendChild(button);

        });
    }

    // Refresh CAPTCHA
    refreshButton.addEventListener("click", function () {

        if (redirectInProgress) return;

        generateCaptcha();

    });

    // Handle Sign in button click
    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (redirectInProgress) return;

        if (!captchaVerified) {

            captchaMessage.textContent =
                "Please complete the CAPTCHA before signing in.";

            captchaMessage.className = "captcha-message error";

            return;
        }

        // Check form validation
        if (!loginForm.checkValidity()) {
            loginForm.reportValidity();
            return;
        }

        redirectInProgress = true;

        // Check Two-Factor Authentication switch
        if (twoFactorSwitch.checked) {

            window.location.href = "two-factor.html";

        } else {

            window.location.href = "index.html";

        }

    });

    // Show / Hide Password
    if (togglePassword) {

        togglePassword.addEventListener("click", function () {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                passwordEyeIcon.classList.replace("bi-eye", "bi-eye-slash");

                togglePassword.setAttribute("aria-label", "Hide password");

            } else {

                passwordInput.type = "password";
                passwordEyeIcon.classList.replace("bi-eye-slash", "bi-eye");

                togglePassword.setAttribute("aria-label", "Show password");

            }

        });

    }

    // Initial CAPTCHA
    generateCaptcha();

});
