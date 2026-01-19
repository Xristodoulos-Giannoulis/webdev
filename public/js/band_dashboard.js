document.addEventListener('DOMContentLoaded', () => {
    // Main dashboard elements
    const dashboardActions = document.getElementById('dashboard-actions');
    const logoutContainer = document.getElementById('logout-container');
    const backButtonContainer = document.getElementById('back-button-container');
    const welcomeParagraph = document.querySelector('.overlay > p');

    // View containers
    const formContainer = document.getElementById('form-container');
    const tbdEventsContainer = document.getElementById('tbd-events-container');

    // Buttons
    const logoutBtn = document.getElementById('logout-btn');
    const setAvailabilityBtn = document.getElementById('set-availability-btn');
    const seeRequestsBtn = document.getElementById('see-requests-btn');
    const submitEventBtn = document.getElementById('submit-public-event-btn');
    const tbdEventsBtn = document.getElementById('tbd-events-btn');
    const seeProfileBtn = document.getElementById('see-profile-btn');
    const backBtn = document.getElementById('back-btn');

    // --- Auth & Data Loading ---
    // First, check if the user is a band
    fetch('/api/session-check')
        .then(res => res.json())
        .then(data => {
            if (!data.user || data.user.type !== 'band') {
                window.location.href = '../index.html';
            } else {
                // If they are a band, load their specific data
                populateDashboardData();
            }
        })
        .catch(() => {
            window.location.href = '../index.html';
        });

    // Fetches band-specific data to populate the dashboard
    async function populateDashboardData() {
        try {
            const response = await fetch('/api/band/me');
            if (!response.ok) throw new Error('Could not fetch band data.');
            const band = await response.json();
            
            // Set the dynamic link for the profile button
            if (seeProfileBtn) {
                seeProfileBtn.href = `./profile.html?band_name=${encodeURIComponent(band.band_name)}`;
            }
        } catch (error) {
            console.error('Error populating dashboard:', error);
            if (seeProfileBtn) {
                seeProfileBtn.style.pointerEvents = 'none';
                seeProfileBtn.style.opacity = '0.5';
            }
        }
    }


    // --- Event Listeners ---
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (backBtn) backBtn.addEventListener('click', showDashboardView);
    if (submitEventBtn) submitEventBtn.addEventListener('click', showSubmitEventForm);
    if (setAvailabilityBtn) setAvailabilityBtn.addEventListener('click', handleSetAvailability);
    if (tbdEventsBtn) tbdEventsBtn.addEventListener('click', showTbdEventsView);


    if (seeRequestsBtn) {
        seeRequestsBtn.addEventListener('click', () => {
            alert('This feature is not yet implemented.');
        });
    }

    // --- View Management ---

    function showDashboardView() {
        // Show main elements
        dashboardActions.classList.remove('hidden');
        logoutContainer.classList.remove('hidden');
        welcomeParagraph.classList.remove('hidden');

        // Hide all sub-view elements
        backButtonContainer.classList.add('hidden');
        formContainer.classList.add('hidden');
        tbdEventsContainer.classList.add('hidden');
        formContainer.innerHTML = ''; // Clear content
        tbdEventsContainer.innerHTML = ''; // Clear content
    }

    function showView(viewContainer) {
        // Hide main elements
        dashboardActions.classList.add('hidden');
        logoutContainer.classList.add('hidden');
        welcomeParagraph.classList.add('hidden');

        // Show the specific view and the back button
        viewContainer.classList.remove('hidden');
        backButtonContainer.classList.remove('hidden');
    }
    
    // --- Specific Feature Logic ---

    // TBD Events
    async function showTbdEventsView() {
        showView(tbdEventsContainer);
        try {
            const response = await fetch('/api/bands/me/events/tbd');
            if (!response.ok) throw new Error('Could not fetch your events.');
            const events = await response.json();
            renderTbdEventsTable(events);
        } catch (error) {
            tbdEventsContainer.innerHTML = `<p style="color: red;">${error.message}</p>`;
        }
    }

    function renderTbdEventsTable(events) {
        if (events.length === 0) {
            tbdEventsContainer.innerHTML = '<p>You have no events to be done.</p>';
            return;
        }

        const tableHTML = `
            <table class="tbd-events-table">
                <thead>
                    <tr>
                        <th>Event Type</th>
                        <th>User</th>
                        <th>Date & Time</th>
                        <th>Location</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${events.map(event => `
                        <tr>
                            <td>${event.event_type}</td>
                            <td>${event.username}</td>
                            <td>${new Date(event.event_datetime).toLocaleString()}</td>
                            <td>${event.event_address}, ${event.event_city}</td>
                            <td><button class="btn grey-btn">Chat</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        tbdEventsContainer.innerHTML = tableHTML;
    }

    // Public Event Submission
    function showSubmitEventForm() {
        showView(formContainer);
        renderEventForm();
    }
    
    // Availability
    async function handleSetAvailability() {
        let availableDates = [];
        try {
            const response = await fetch('/api/bands/me/availability');
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Failed to fetch availability:', response.status, errorText);
                showToast('Error: Could not fetch availability. Check console for details.', 'error');
                return;
            }
            availableDates = await response.json();
        } catch (error) {
            console.error('Network error fetching availability:', error);
            showToast('Network error. Please try again.', 'error');
            return;
        }

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.style.display = 'none'; // Hide the input
        document.body.appendChild(dateInput);

        dateInput.addEventListener('change', async (event) => {
            const selectedDate = event.target.value;
            document.body.removeChild(dateInput); // Clean up the input
            if (!selectedDate) return;

            const isAlreadyAvailable = availableDates.includes(selectedDate);
            const method = isAlreadyAvailable ? 'DELETE' : 'POST';
            const action = isAlreadyAvailable ? 'Removed' : 'Added';

            try {
                const response = await fetch('/api/bands/me/availability', {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ date: selectedDate })
                });

                if (!response.ok) {
                    throw new Error(`Failed to ${action.toLowerCase()} date.`);
                }
                
                showToast(`${action} ${selectedDate} from availability.`, 'success');

            } catch (error) {
                showToast(error.message, 'error');
            }
        });
        
        // Also clean up if the user cancels the picker
        dateInput.addEventListener('cancel', () => {
             document.body.removeChild(dateInput);
        });

        try {
            dateInput.showPicker();
        } catch (error) {
            console.error('showPicker() is not supported, or was cancelled.', error);
            showToast('Could not open date picker.', 'error');
            document.body.removeChild(dateInput); // Clean up on error
        }
    }

    function showToast(message, type = 'info') {
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 500);
        }, 3000);
    }

    async function handleLogout() {
        try {
            await fetch('/api/logout', { method: 'POST' });
            window.location.href = '../index.html';
        } catch (error) {
            console.error('Logout error:', error);
            alert('An error occurred during logout.');
        }
    }

    function renderEventForm() {
        formContainer.innerHTML = `
            <h3>Submit a New Public Event</h3>
            <form id="public-event-form" class="app-form">
                <label for="event_type">Event Type (e.g., Concert, Festival):</label>
                <input type="text" id="event_type" name="event_type" required>
                <label for="event_datetime">Date and Time:</label>
                <input type="datetime-local" id="event_datetime" name="event_datetime" required>
                <label for="event_description">Description:</label>
                <textarea id="event_description" name="event_description" rows="4" required></textarea>
                <label for="participants_price">Ticket Price (€):</label>
                <input type="number" id="participants_price" name="participants_price" min="0" step="0.01" required>
                <label for="event_city">City:</label>
                <input type="text" id="event_city" name="event_city" required>
                <label for="event_address">Address:</label>
                <input type="text" id="event_address" name="event_address" required>
                <div id="form-feedback"></div>
                <div class="form-button-group">
                    <button type="submit" class="btn purple-btn">Submit Event</button>
                </div>
            </form>
        `;
        document.getElementById('public-event-form').addEventListener('submit', handleEventSubmission);
    }

    async function handleEventSubmission(e) {
        e.preventDefault();
        const form = e.target;
        const feedbackEl = document.getElementById('form-feedback');
        feedbackEl.textContent = '';
        const formData = {
            event_type: form.event_type.value,
            event_datetime: form.event_datetime.value,
            event_description: form.event_description.value,
            participants_price: form.participants_price.value,
            event_city: form.event_city.value,
            event_address: form.event_address.value,
        };
        try {
            const response = await fetch('/api/bands/me/events/public', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const result = await response.json();
            if (response.ok) {
                feedbackEl.style.color = 'green';
                feedbackEl.textContent = 'Event submitted successfully!';
                setTimeout(() => showDashboardView(), 2000);
            } else {
                feedbackEl.style.color = 'red';
                feedbackEl.textContent = result.message || 'An error occurred.';
            }
        } catch (error) {
            feedbackEl.style.color = 'red';
            feedbackEl.textContent = 'A network error occurred. Please try again.';
        }
    }
});