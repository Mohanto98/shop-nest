
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "shopnest_support_tickets";

    const queryForm = document.getElementById("queryForm");
    const ticketList = document.getElementById("ticketList");
    const emptyState = document.getElementById("ticketEmptyState");

    const totalTickets = document.getElementById("totalTickets");
    const openTickets = document.getElementById("openTickets");
    const resolvedTickets = document.getElementById("resolvedTickets");
    const ticketCount = document.getElementById("ticketCount");

    const descriptionInput = document.getElementById("issueDescription");
    const descriptionCount = document.getElementById("descriptionCount");

    const modalElement = document.getElementById("ticketDetailsModal");
    const ticketModal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const ticketDetailsTitle = document.getElementById("ticketDetailsTitle");
    const ticketDetailsBody = document.getElementById("ticketDetailsBody");


    // Read saved tickets
    function getTickets() {
        try {
            const tickets = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

            return Array.isArray(tickets) ? tickets : [];

        } catch (error) {
            console.error("Unable to load support tickets:", error);
            return [];
        }
    }


    // Save tickets
    function saveTickets(tickets) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
            return true;

        } catch (error) {
            console.error("Unable to save support tickets:", error);
            alert("Unable to save your ticket. Please check your browser storage.");
            return false;
        }
    }


    // Escape user-entered content before inserting into HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    // Format date
    function formatDate(dateValue) {
        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }


    // Status CSS class
    function getStatusClass(status) {

        switch (status) {

            case "Open":
                return "status-open";

            case "In Progress":
                return "status-in-progress";

            case "Resolved":
                return "status-resolved";

            case "Closed":
                return "status-closed";

            default:
                return "status-open";
        }
    }


    // Update ticket summary
    function renderSummary(tickets) {

        const total = tickets.length;

        const open = tickets.filter(ticket =>
            ticket.status === "Open" || ticket.status === "In Progress"
        ).length;

        const resolved = tickets.filter(ticket =>
            ticket.status === "Resolved"
        ).length;

        totalTickets.textContent = total;
        openTickets.textContent = open;
        resolvedTickets.textContent = resolved;

        ticketCount.textContent =
            `${total} ${total === 1 ? "Ticket" : "Tickets"}`;
    }


    // Display previous tickets
    function renderTickets() {

        const tickets = getTickets();

        renderSummary(tickets);

        if (tickets.length === 0) {

            ticketList.innerHTML = "";
            emptyState.style.display = "block";

            return;
        }

        emptyState.style.display = "none";

        // Latest ticket first
        const sortedTickets = [...tickets].sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        ticketList.innerHTML = sortedTickets.map(ticket => `

            <article class="ticket-item">

                <div class="ticket-item-header">

                    <div>
                        <span class="ticket-id">
                            #${escapeHTML(ticket.id)}
                        </span>

                        <h5>${escapeHTML(ticket.subject)}</h5>

                        <span class="ticket-date">
                            <i class="bi bi-calendar3"></i>
                            ${formatDate(ticket.createdAt)}
                        </span>
                    </div>

                    <span class="ticket-status ${getStatusClass(ticket.status)}">
                        ${escapeHTML(ticket.status)}
                    </span>

                </div>

                <div class="ticket-description">
                    ${escapeHTML(ticket.description)}
                </div>

                <div class="ticket-reply">

                    <strong>
                        <i class="bi bi-info-circle me-1"></i>
                        Support Acknowledgement
                    </strong>

                    <p>
                        ${escapeHTML(ticket.reply ||
                            "Your request has been received. Our support team will review it.")}
                    </p>

                </div>

                <div class="ticket-item-footer">

                    <span class="ticket-type">
                        ${escapeHTML(ticket.issueType)}
                    </span>

                    <button type="button"
                            class="view-ticket-btn"
                            data-ticket-id="${escapeHTML(ticket.id)}">

                        View Details
                        <i class="bi bi-arrow-right"></i>

                    </button>

                </div>

            </article>

        `).join("");
    }


    // Description character counter
    descriptionInput.addEventListener("input", function () {
        descriptionCount.textContent = this.value.length;
    });


    // Raise new ticket
    queryForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!queryForm.checkValidity()) {
            queryForm.reportValidity();
            return;
        }

        const issueType = document.getElementById("issueType").value.trim();
        const orderId = document.getElementById("orderId").value.trim();
        const subject = document.getElementById("issueSubject").value.trim();
        const description = descriptionInput.value.trim();

        if (description.length < 10) {
            alert("Please provide at least 10 characters in the issue description.");
            descriptionInput.focus();
            return;
        }

        const tickets = getTickets();

        const newTicket = {

            id: "SN-TKT-" + Date.now(),

            issueType: issueType,

            orderId: orderId,

            subject: subject,

            description: description,

            status: "Open",

            createdAt: new Date().toISOString(),

            // This is an automatic acknowledgement,
            // not a reply from a real support agent.
            reply: "Thank you for contacting ShopNest. Your ticket has been received. Our support team will review your request and update you."

        };

        tickets.push(newTicket);

        if (!saveTickets(tickets)) {
            return;
        }

        // Refresh ticket list
        renderTickets();

        // Reset form
        queryForm.reset();
        descriptionCount.textContent = "0";

        alert("Your support ticket has been raised successfully!\nTicket ID: " + newTicket.id);

    });


    // Open ticket details
    ticketList.addEventListener("click", function (event) {

        const viewButton = event.target.closest("[data-ticket-id]");

        if (!viewButton) {
            return;
        }

        const ticketId = viewButton.dataset.ticketId;

        const ticket = getTickets().find(item => item.id === ticketId);

        if (!ticket) {
            return;
        }

        ticketDetailsTitle.textContent = "Ticket #" + ticket.id;

        ticketDetailsBody.innerHTML = `

            <div class="ticket-detail-row">
                <label>Ticket ID</label>
                <p>${escapeHTML(ticket.id)}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Issue Type</label>
                <p>${escapeHTML(ticket.issueType)}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Subject</label>
                <p>${escapeHTML(ticket.subject)}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Order ID</label>
                <p>${escapeHTML(ticket.orderId || "Not provided")}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Description</label>
                <p>${escapeHTML(ticket.description)}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Date Raised</label>
                <p>${formatDate(ticket.createdAt)}</p>
            </div>

            <div class="ticket-detail-row">
                <label>Current Status</label>
                <span class="ticket-status ${getStatusClass(ticket.status)}">
                    ${escapeHTML(ticket.status)}
                </span>
            </div>

            <div class="ticket-reply">
                <strong>
                    <i class="bi bi-info-circle me-1"></i>
                    Support Acknowledgement
                </strong>

                <p>${escapeHTML(ticket.reply ||
                    "Your request has been received and is awaiting review.")}</p>
            </div>

        `;

        ticketModal.show();

    });


    // Initial rendering
    renderTickets();


    // Update if another browser tab changes the tickets
    window.addEventListener("storage", function (event) {

        if (event.key === STORAGE_KEY) {
            renderTickets();
        }

    });

});
