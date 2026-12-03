
document.addEventListener("DOMContentLoaded", function () {

    // Demo referral configuration
    // Later, these values will come from Spring Boot APIs.

    const REFERRAL_CODE = "SHOPNEST100";
    const REFERRAL_REWARD = 100;
    const FRIEND_REWARD = 50;

    const STORAGE_KEY = "shopnest_referral_history";

    const referralCodeElement = document.getElementById("referralCode");
    const referralLinkElement = document.getElementById("referralLink");

    const copyCodeButton = document.getElementById("copyReferralCode");
    const copyLinkButton = document.getElementById("copyReferralLink");

    const copyFeedback = document.getElementById("copyFeedback");


    // Escape values before rendering HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    // Format currency
    function formatCurrency(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN");
    }


    // Generate referral URL
    function getReferralLink() {

        const registrationUrl = new URL("register.html", window.location.href);

        registrationUrl.searchParams.set("ref", REFERRAL_CODE);

        return registrationUrl.href;
    }


    // Copy text to clipboard
    async function copyText(text) {

        try {

            if (navigator.clipboard && window.isSecureContext) {

                await navigator.clipboard.writeText(text);

            } else {

                const temporaryInput = document.createElement("textarea");

                temporaryInput.value = text;
                temporaryInput.style.position = "fixed";
                temporaryInput.style.opacity = "0";

                document.body.appendChild(temporaryInput);

                temporaryInput.select();

                const copied = document.execCommand("copy");

                temporaryInput.remove();

                if (!copied) {
                    throw new Error("Copy operation failed");
                }
            }

            return true;

        } catch (error) {

            console.error("Unable to copy:", error);

            return false;
        }
    }


    // Show copy feedback
    function showCopyFeedback(message, success = true) {

        copyFeedback.textContent = message;

        copyFeedback.style.color = success ? "#34d399" : "#f87171";

    }


    // Initialize referral code and link
    referralCodeElement.textContent = REFERRAL_CODE;
    referralLinkElement.value = getReferralLink();


    // Copy referral code
    copyCodeButton.addEventListener("click", async function () {

        const copied = await copyText(REFERRAL_CODE);

        showCopyFeedback(
            copied ? "Referral code copied successfully!" : "Unable to copy referral code.",
            copied
        );

    });


    // Copy referral link
    copyLinkButton.addEventListener("click", async function () {

        const copied = await copyText(getReferralLink());

        showCopyFeedback(
            copied ? "Referral link copied successfully!" : "Unable to copy referral link.",
            copied
        );

    });


    // Share message
    function getShareMessage() {

        return `Join me on ShopNest! Use my referral code ${REFERRAL_CODE} when registering and enjoy your referral benefits.

Register here: ${getReferralLink()}`;
    }


    // WhatsApp sharing
    document.getElementById("shareWhatsApp").addEventListener("click", function () {

        const whatsappUrl =
            "https://wa.me/?text=" + encodeURIComponent(getShareMessage());

        window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    });


    // Email sharing
    document.getElementById("shareEmail").addEventListener("click", function () {

        const subject = "Join me on ShopNest!";
        const body = getShareMessage();

        const emailUrl =
            "mailto:?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        window.location.href = emailUrl;

    });


    // Other sharing options
    document.getElementById("shareOther").addEventListener("click", async function () {

        if (navigator.share) {

            try {

                await navigator.share({
                    title: "Join ShopNest",
                    text: getShareMessage(),
                    url: getReferralLink()
                });

            } catch (error) {

                if (error.name !== "AbortError") {
                    console.error("Sharing failed:", error);
                }

            }

        } else {

            const copied = await copyText(getShareMessage());

            showCopyFeedback(
                copied
                    ? "Invitation message copied. You can share it anywhere!"
                    : "Unable to copy invitation message.",
                copied
            );

        }

    });


    // Read referral history
    function getReferralHistory() {

        try {

            const savedData = localStorage.getItem(STORAGE_KEY);

            if (savedData === null) {

                // Sample data for initial frontend demonstration.
                // These are not real invitations or customer records.

                const sampleHistory = [

                    {
                        id: 1,
                        friend: "Rahul",
                        date: "2026-11-20",
                        status: "Completed",
                        cashback: REFERRAL_REWARD
                    },

                    {
                        id: 2,
                        friend: "Amit",
                        date: "2026-11-25",
                        status: "Pending",
                        cashback: REFERRAL_REWARD
                    },

                    {
                        id: 3,
                        friend: "Priya",
                        date: "2026-11-27",
                        status: "Completed",
                        cashback: REFERRAL_REWARD
                    },

                    {
                        id: 4,
                        friend: "Ankit",
                        date: "2026-11-29",
                        status: "Registered",
                        cashback: 0
                    }

                ];

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(sampleHistory)
                );

                return sampleHistory;
            }

            const history = JSON.parse(savedData);

            return Array.isArray(history) ? history : [];

        } catch (error) {

            console.error("Unable to load referral history:", error);

            return [];
        }
    }


    // Format date
    function formatDate(dateString) {

        return new Date(dateString + "T00:00:00").toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    }


    // Get status CSS class
    function getReferralStatusClass(status) {

        switch (status) {

            case "Completed":
                return "completed";

            case "Pending":
                return "pending";

            case "Registered":
                return "registered";

            default:
                return "";
        }

    }


    // Render referral history and summary
    function renderReferralHistory() {

        const history = getReferralHistory();

        const historyBody = document.getElementById("referralHistoryBody");
        const emptyState = document.getElementById("referralEmptyState");

        const friendsInvited = document.getElementById("friendsInvited");
        const successfulReferrals = document.getElementById("successfulReferrals");
        const pendingCashback = document.getElementById("pendingCashback");
        const earnedCashback = document.getElementById("earnedCashback");


        // Summary calculations
        const totalInvited = history.length;

        const successfulCount = history.filter(item =>
            item.status === "Completed"
        ).length;

        const pendingAmount = history
            .filter(item => item.status === "Pending")
            .reduce((total, item) => total + Number(item.cashback || 0), 0);

        const earnedAmount = history
            .filter(item => item.status === "Completed")
            .reduce((total, item) => total + Number(item.cashback || 0), 0);


        // Update summary cards
        friendsInvited.textContent = totalInvited;

        successfulReferrals.textContent = successfulCount;

        pendingCashback.textContent = formatCurrency(pendingAmount);

        earnedCashback.textContent = formatCurrency(earnedAmount);


        // Empty state
        if (history.length === 0) {

            historyBody.innerHTML = "";

            emptyState.style.display = "block";

            return;
        }

        emptyState.style.display = "none";


        // Latest referrals first
        const sortedHistory = [...history].sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );


        historyBody.innerHTML = sortedHistory.map(item => `

            <tr>

                <td>
                    <strong>${escapeHTML(item.friend)}</strong>
                </td>

                <td>${formatDate(item.date)}</td>

                <td>
                    <span class="referral-status ${getReferralStatusClass(item.status)}">
                        ${escapeHTML(item.status)}
                    </span>
                </td>

                <td>
                    <strong>${formatCurrency(item.cashback)}</strong>
                </td>

            </tr>

        `).join("");

    }


    // Initial rendering
    renderReferralHistory();

});
