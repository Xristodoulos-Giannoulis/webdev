document.addEventListener('DOMContentLoaded', () => {
    // Containers
    const dashboardContainer = document.getElementById('dashboard-container');
    const userListContainer = document.getElementById('user-list-container');
    const reviewListContainer = document.getElementById('review-list-container');
    const statsContainer = document.getElementById('stats-container');
    const backButtonContainer = document.getElementById('back-button-container');
    const logoutContainer = document.querySelector('.logout-container');
    const welcomeText = document.getElementById('welcome-text');

    // Buttons
    const logoutButton = document.getElementById('logout-button');
    const deleteUsersBtn = document.getElementById('delete-users-btn');
    const reviewsApprovalBtn = document.getElementById('reviews-approval-btn');
    const seeStatsBtn = document.getElementById('see-stats-btn');
    const backBtn = document.getElementById('back-btn');

    // Session check
    fetch('/api/session-check')
        .then(res => res.json())
        .then(data => {
            if (!data.user || data.user.type !== 'admin') {
                window.location.href = '/html/admin_login.html';
            }
        })
        .catch(() => {
            window.location.href = '/html/admin_login.html';
        });

    // Event Listeners
    if (logoutButton) logoutButton.addEventListener('click', handleLogout);
    if (deleteUsersBtn) deleteUsersBtn.addEventListener('click', showUserList);
    if (reviewsApprovalBtn) reviewsApprovalBtn.addEventListener('click', showReviewList);
    if (seeStatsBtn) seeStatsBtn.addEventListener('click', showStatsView);
    if (backBtn) backBtn.addEventListener('click', showDashboard);

    function showDashboard() {
        dashboardContainer.classList.remove('hidden');
        userListContainer.classList.add('hidden');
        reviewListContainer.classList.add('hidden');
        statsContainer.classList.add('hidden');
        backButtonContainer.classList.add('hidden');
        logoutContainer.classList.remove('hidden');
        welcomeText.textContent = 'Admin Dashboard';

        // Clear content from sub-views
        userListContainer.innerHTML = '';
        reviewListContainer.innerHTML = '';
        statsContainer.innerHTML = '';
    }

    // --- User Deletion Logic ---
    async function showUserList() {
        showView(userListContainer, 'User Management');
        try {
            const response = await fetch('/api/admin/users');
            if (!response.ok) throw new Error('Failed to fetch users.');
            const users = await response.json();
            renderUserTable(users);
        } catch (error) {
            userListContainer.innerHTML = `<p style="color: red;">${error.message}</p>`;
        }
    }

    function renderUserTable(users) {
        if (users.length === 0) {
            userListContainer.innerHTML = '<p>No users found.</p>';
            return;
        }
        const tableHTML = `<table class="user-table">...</table>`; // Abridged for brevity
        userListContainer.innerHTML = tableHTML;
    }

    // --- Review Approval Logic ---
    async function showReviewList() {
        showView(reviewListContainer, 'Review Approvals');
        try {
            const response = await fetch('/api/admin/reviews/pending');
            if (!response.ok) throw new Error('Failed to fetch reviews.');
            const reviews = await response.json();
            renderReviewCards(reviews);
        } catch (error) {
            reviewListContainer.innerHTML = `<p style="color: red;">${error.message}</p>`;
        }
    }

    function renderReviewCards(reviews) {
        if (reviews.length === 0) {
            reviewListContainer.innerHTML = '<p>No pending reviews found.</p>';
            return;
        }
        const cardsHTML = reviews.map(review => `
            <div class="review-card" data-review-id="${review.review_id}">
                <div class="review-details">
                    <p><strong>Review ID:</strong> ${review.review_id}</p>
                    <p><strong>Band:</strong> ${review.band_name}</p>
                    <p><strong>Reviewer:</strong> ${review.sender}</p>
                    <p><strong>Rating:</strong> ${review.rating}/5</p>
                    <p><strong>Description:</strong> ${review.review}</p>
                </div>
                <div class="review-actions">
                    <button class="btn approve-btn" data-review-id="${review.review_id}">
                        <img src="https://img.icons8.com/ios-glyphs/24/ffffff/checked--v1.png" alt="Approve">
                    </button>
                    <button class="btn reject-btn" data-review-id="${review.review_id}">
                        <img src="https://img.icons8.com/ios-glyphs/24/ffffff/multiply.png" alt="Reject">
                    </button>
                </div>
            </div>
        `).join('');
        reviewListContainer.innerHTML = cardsHTML;
    }

    // --- Statistics Logic ---
    function showStatsView() {
        showView(statsContainer, 'Platform Statistics');
        statsContainer.innerHTML = `
            <div id="kpi-revenue-container" class="kpi-container"></div>
            <div id="bands-by-city-chart" class="chart-container"></div>
            <div id="user-band-chart" class="chart-container"></div>
            <div id="event-types-chart" class="chart-container"></div>
        `;
        
        google.charts.load('current', {'packages':['corechart', 'bar']});
        google.charts.setOnLoadCallback(drawAllCharts);
    }

    async function drawAllCharts() {
        const chartOptions = {
            backgroundColor: 'transparent',
            legend: { textStyle: { color: '#FFF' } },
            titleTextStyle: { color: '#FFF' },
            hAxis: { textStyle: { color: '#DDD' }, titleTextStyle: { color: '#DDD' } },
            vAxis: { textStyle: { color: '#DDD' }, titleTextStyle: { color: '#DDD' } }
        };

        try {
            const [revenueData, bandsData, userBandData, eventData] = await Promise.all([
                fetch('/api/admin/stats/revenue').then(res => res.json()),
                fetch('/api/admin/stats/bands-by-city').then(res => res.json()),
                fetch('/api/admin/stats/user-band-counts').then(res => res.json()),
                fetch('/api/admin/stats/event-counts').then(res => res.json())
            ]);

            // Draw KPI
            drawRevenueKpi(revenueData);
            // Draw Charts
            drawBandsByCityChart(bandsData, chartOptions);
            drawUserBandChart(userBandData, chartOptions);
            drawEventTypesChart(eventData, chartOptions);

        } catch (error) {
            statsContainer.innerHTML = `<p style="color: red;">Error loading statistics: ${error.message}</p>`;
        }
    }

    function drawRevenueKpi(data) {
        const container = document.getElementById('kpi-revenue-container');
        container.innerHTML = `
            <div class="kpi-title">Total Site Revenue</div>
            <div class="kpi-value">€${data.revenue.toFixed(2)}</div>
        `;
    }

    function drawBandsByCityChart(data, options) {
        const dataTable = new google.visualization.DataTable();
        dataTable.addColumn('string', 'City');
        dataTable.addColumn('number', 'Bands');
        dataTable.addRows(data.map(item => [item.band_city, item.count]));
        const chart = new google.visualization.BarChart(document.getElementById('bands-by-city-chart'));
        chart.draw(dataTable, {...options, title: 'Number of Bands per City'});
    }

    function drawUserBandChart(data, options) {
        const dataTable = google.visualization.arrayToDataTable([
            ['Type', 'Count'],
            ['Users', data.users],
            ['Bands', data.bands]
        ]);
        const chart = new google.visualization.PieChart(document.getElementById('user-band-chart'));
        chart.draw(dataTable, {...options, title: 'Users vs. Bands Ratio'});
    }

    function drawEventTypesChart(data, options) {
        const dataTable = google.visualization.arrayToDataTable([
            ['Type', 'Count'],
            ['Public Events', data.public_events],
            ['Private Events', data.private_events]
        ]);
        const chart = new google.visualization.PieChart(document.getElementById('event-types-chart'));
        chart.draw(dataTable, {...options, title: 'Public vs. Private Events Ratio'});
    }

    // --- General Functions & Event Delegation ---
    function showView(viewContainer, title) {
        dashboardContainer.classList.add('hidden');
        userListContainer.classList.add('hidden');
        reviewListContainer.classList.add('hidden');
        statsContainer.classList.add('hidden');
        logoutContainer.classList.add('hidden');

        viewContainer.classList.remove('hidden');
        backButtonContainer.classList.remove('hidden');
        welcomeText.textContent = title;
    }

    async function handleLogout() {
        try {
            await fetch('/api/logout', { method: 'POST' });
            window.location.href = '/html/admin_login.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    document.body.addEventListener('click', async (e) => {
        if (e.target.classList.contains('approve-btn') || e.target.closest('.approve-btn')) {
            const button = e.target.closest('.approve-btn');
            const reviewId = button.dataset.reviewId;
            await updateReviewStatus(reviewId, 'published', button.closest('.review-card'));
        } else if (e.target.classList.contains('reject-btn') || e.target.closest('.reject-btn')) {
            const button = e.target.closest('.reject-btn');
            const reviewId = button.dataset.reviewId;
            await updateReviewStatus(reviewId, 'rejected', button.closest('.review-card'));
        }
    });

    async function updateReviewStatus(reviewId, status, reviewCardElement) {
        try {
            const response = await fetch(`/reviewStatus/${reviewId}/${status}`, {
                method: 'PUT'
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Failed to update review status to ${status}.`);
            }
            reviewCardElement.remove(); // Remove the card from display
            console.log(`Review ${reviewId} ${status} successfully.`);
        } catch (error) {
            console.error('Error updating review status:', error);
            alert(error.message); // Provide user feedback
        }
    }

    async function updateItem(url, method, elementToRemove) {
        // ... existing function
    }
});
