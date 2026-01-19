document.addEventListener('DOMContentLoaded', () => {
    const userLoginBtn = document.getElementById('login-btn');
    const bandLoginBtn = document.getElementById('band-login-btn');
    const initialActions = document.getElementById('initial-actions');
    const welcomeText = document.getElementById('welcome-text');
    const loginContainer = document.getElementById('login-container');
    const loginForm = document.getElementById('login-form');
    const profileContainer = document.getElementById('profile-container');
    const reviewActions = document.getElementById('review-actions');
    const testActions = document.getElementById('test-actions');
    const loginBackContainer = document.getElementById('login-back-container');
    const loginBackBtn = document.getElementById('login-back-btn');
    const browseBandsView = document.getElementById('browse-bands-view');
    const browseBandsBackBtn = document.getElementById('browse-bands-back-btn');
    const bandCardsContainer = document.getElementById('band-cards-container');
    const overlay = document.querySelector('.overlay'); // Added DOM reference for overlay

    // Check for existing session on page load
    const storedUser = sessionStorage.getItem('loggedInUser');
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser);
            // Verify session with the backend to ensure it's still valid
            fetch('/api/session-check')
                .then(res => res.json())
                .then(data => {
                    if (data.user && data.user.id === user.id && data.user.type === user.type) {
                        showProfileView(user);
                    } else {
                        // Session invalid or expired, clear local storage and show initial view
                        sessionStorage.removeItem('loggedInUser');
                        showInitialView();
                    }
                })
                .catch(error => {
                    console.error('Session check failed:', error);
                    sessionStorage.removeItem('loggedInUser');
                    showInitialView();
                });
        } catch (e) {
            console.error('Error parsing stored user data:', e);
            sessionStorage.removeItem('loggedInUser');
            showInitialView();
        }
    } else {
        showInitialView(); // No stored user, show login/register options
    }

    let loginType = 'user'; // 'user' or 'band'

    function showInitialView() {
        if (profileContainer) profileContainer.classList.add('hidden');
        if (loginContainer) loginContainer.classList.add('hidden');
        if (loginBackContainer) loginBackContainer.classList.add('hidden');
        if (welcomeText) {
            welcomeText.textContent = 'Welcome!';
            welcomeText.classList.remove('hidden');
        }
        if (initialActions) initialActions.classList.remove('hidden');
        if (reviewActions) reviewActions.classList.remove('hidden');
        if (testActions) testActions.classList.remove('hidden');
        if (overlay) overlay.classList.remove('overlay-wide'); // Ensure overlay is not wide
    }

    function showLoginView(type) {
        loginType = type;
        if (initialActions) initialActions.classList.add('hidden');
        if (reviewActions) reviewActions.classList.add('hidden');
        if (testActions) testActions.classList.add('hidden');
        if (welcomeText) welcomeText.textContent = `${type.charAt(0).toUpperCase() + type.slice(1)} Login`;
        if (loginContainer) loginContainer.classList.remove('hidden');
        if (loginBackContainer) loginBackContainer.classList.remove('hidden');
        if (overlay) overlay.classList.remove('overlay-wide'); // Ensure overlay is not wide
    }

    function showProfileView(user) {
        if (user.type === 'band') {
            window.location.href = 'html/band_dashboard.html';
            return;
        }

        if (welcomeText) welcomeText.classList.add('hidden');
        if (loginContainer) loginContainer.classList.add('hidden');
        if (loginBackContainer) loginBackContainer.classList.add('hidden');
        if (initialActions) initialActions.classList.add('hidden');
        if (reviewActions) reviewActions.classList.add('hidden');
        if (testActions) testActions.classList.add('hidden');
        if (profileContainer) profileContainer.classList.remove('hidden'); // Ensure profile container is shown
        if (overlay) overlay.classList.remove('overlay-wide'); // Ensure overlay is not wide for dashboard view

        // Render the main user dashboard buttons
        profileContainer.innerHTML = `
            <h2>Welcome, ${user.username}!</h2>
            <p>What would you like to do?</p>
            <div class="button-group">
                <button id="check-info-btn" class="btn user-btn">
                    <span>Check Info</span>
                    <img src="https://img.icons8.com/ios-filled/24/ffffff/info.png" alt="Info Icon">
                </button>
                <button id="logout-btn" class="btn black-btn">
                    <span>Logout</span>
                    <img src="https://img.icons8.com/ios-filled/24/ffffff/logout-rounded-left.png" alt="Logout Icon">
                </button>
                <button id="browse-bands-btn" class="btn red-btn">
                    <span>Browse Bands</span>
                    <img src="https://img.icons8.com/ios-glyphs/24/ffffff/search--v1.png" alt="Search Icon">
                </button>
            </div>
            <div id="user-info-container" style="margin-top: 20px;"></div>
        `;
        // Add event listeners for the dynamically created buttons
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
        document.getElementById('check-info-btn').addEventListener('click', () => window.location.href = 'html/personal_info.html');
        document.getElementById('browse-bands-btn').addEventListener('click', showBrowseBandsView);
    }

    function showProfileDashboardView() {
        if (profileContainer) profileContainer.classList.remove('hidden');
        if (browseBandsView) browseBandsView.classList.add('hidden');
        if (overlay) overlay.classList.remove('overlay-wide'); // Ensure overlay is not wide
        // Re-attach event listeners for dashboard buttons if they were removed/overwritten
        const user = JSON.parse(sessionStorage.getItem('loggedInUser')); // Assuming user data is stored in session storage after login
        if (user) {
             document.getElementById('logout-btn').addEventListener('click', handleLogout);
             document.getElementById('check-info-btn').addEventListener('click', () => window.location.href = 'html/personal_info.html');
             document.getElementById('browse-bands-btn').addEventListener('click', showBrowseBandsView);
        }
    }


    function showBrowseBandsView() {
        if (profileContainer) profileContainer.classList.add('hidden');
        if (browseBandsView) browseBandsView.classList.remove('hidden');
        if (overlay) overlay.classList.add('overlay-wide'); // Make overlay wide for browse bands
        fetchAndRenderAllBands();
    }

    async function fetchAndRenderAllBands() {
        if (bandCardsContainer) bandCardsContainer.innerHTML = '<p>Loading bands...</p>'; // Loading message
        try {
            const response = await fetch('/api/bands');
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch bands.');
            }
            const bands = await response.json();

            if (bands.length === 0) {
                if (bandCardsContainer) bandCardsContainer.innerHTML = '<p>No bands available at the moment.</p>';
                return;
            }

            if (bandCardsContainer) bandCardsContainer.innerHTML = ''; // Clear loading message

            bands.forEach(band => {
                const bandCard = document.createElement('div');
                bandCard.className = 'band-card'; // This class needs to be styled in style.css

                let photoHtml = '';
                if (band.photo) {
                    photoHtml = `<img src="${band.photo}" alt="${band.band_name}" class="band-photo">`;
                }

                bandCard.innerHTML = `
                    ${photoHtml}
                    <h3>${band.band_name}</h3>
                    <p class="genre">${band.music_genres || 'N/A'}</p>
                    <p class="description">${band.band_description || 'No description available.'}</p>
                    <div class="band-card-actions">
                        <a href="html/profile.html?band_name=${encodeURIComponent(band.band_name)}" class="btn blue-btn">
                            <span>See Profile</span>
                            <img src="https://img.icons8.com/ios-filled/24/ffffff/user.png" alt="Profile Icon">
                        </a>
                        <button class="btn date-book-btn" data-band-id="${band.band_id}" data-band-name="${band.band_name}">
                            <span>See Available Dates</span>
                            <img src="https://img.icons8.com/ios-filled/24/ffffff/calendar--v1.png" alt="Calendar Icon">
                        </button>
                    </div>
                    <div id="available-dates-${band.band_id}" class="available-dates-panel hidden"></div>
                `;
                if (bandCardsContainer) bandCardsContainer.appendChild(bandCard);
            });

            // Attach event listeners after all cards are rendered
            document.querySelectorAll('.date-book-btn').forEach(button => {
                button.addEventListener('click', (event) => {
                    const bandId = event.currentTarget.dataset.bandId;
                    toggleAvailableDates(bandId);
                });
            });

        } catch (error) {
            console.error('Error fetching and rendering bands:', error);
            if (bandCardsContainer) bandCardsContainer.innerHTML = `<p style="color: red;">Error loading bands: ${error.message}</p>`;
        }
    }

    async function toggleAvailableDates(bandId) {
        const datesPanel = document.getElementById(`available-dates-${bandId}`);
        if (!datesPanel) return;

        // Toggle visibility
        datesPanel.classList.toggle('hidden');

        // If visible and empty, fetch dates
        if (!datesPanel.classList.contains('hidden') && datesPanel.innerHTML === '') {
            datesPanel.innerHTML = '<p>Loading available dates...</p>';
            try {
                const response = await fetch(`/api/bands/${bandId}/availability`);
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to fetch available dates.');
                }
                const availableDates = await response.json();
                
                const filteredDates = availableDates.filter(date => date !== null);

                // Construct HTML content
                const finalHtmlContent = `
                    <p class="available-dates-title">Available Dates:</p>
                    <div class="dates-list">
                        ${filteredDates.map(date => { // Use filteredDates here
                            const dateParts = date.split('-'); // date is like "YYYY-MM-DD"
                            const year = parseInt(dateParts[0]);
                            const month = parseInt(dateParts[1]) - 1; // Month is 0-indexed
                            const day = parseInt(dateParts[2]);
                            const displayDate = new Date(year, month, day).toLocaleDateString();
                            return `
                                <div class="available-date-item">
                                    <span>${displayDate}</span>
                                    <button class="btn request-book-btn">Request to Book</button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `;
                console.log('Frontend: Generated HTML for datesPanel:', finalHtmlContent); // Debug 3
                console.log('Frontend: datesPanel element:', datesPanel); // Debug 4
                datesPanel.innerHTML = finalHtmlContent;

                if (filteredDates.length === 0) { // Check length after populating HTML
                    datesPanel.innerHTML = '<p>No available dates found.</p>';
                }

            } catch (error) {
                console.error('Error fetching available dates:', error);
                datesPanel.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
            }
        }
    }


    // Event Listeners
    if (userLoginBtn) {
        userLoginBtn.addEventListener('click', () => showLoginView('user'));
    }
    if (bandLoginBtn) {
        bandLoginBtn.addEventListener('click', () => showLoginView('band'));
    }
    
    if (loginBackBtn) {
        loginBackBtn.addEventListener('click', showInitialView);
    }
    
    if (browseBandsBackBtn) { // Listener for the back button in browse bands view
        browseBandsBackBtn.addEventListener('click', showProfileDashboardView);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const username = loginForm.elements.username.value;
            const password = loginForm.elements.password.value;
            let feedbackEl = document.getElementById('login-feedback');
            if (feedbackEl) feedbackEl.remove();

            if (!username || !password) {
                displayLoginError('Username and password are required.');
                return;
            }

            const endpoint = loginType === 'user' ? '/api/login' : '/api/login/band';
            
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password }),
                });

                const result = await response.json();

                if (response.ok) {
                    sessionStorage.setItem('loggedInUser', JSON.stringify(result.user)); // Store user data
                    showProfileView(result.user);
                } else {
                    displayLoginError(result.message || 'Login failed.');
                }
            } catch (error) {
                displayLoginError('An unexpected network error occurred.');
            }
        });
    }

    async function handleLogout() {
        try {
            const response = await fetch('/api/logout', { method: 'POST' });
            if (response.ok) {
                sessionStorage.removeItem('loggedInUser'); // Clear user data
                showInitialView();
            } else {
                const data = await response.json();
                alert(`Logout failed: ${data.message}`);
            }
        } catch (error) {
            alert('Error during logout.');
        }
    }

    function displayLoginError(message) {
        let feedbackEl = document.getElementById('login-feedback');
        if (!feedbackEl) {
            feedbackEl = document.createElement('div');
            feedbackEl.id = 'login-feedback';
            feedbackEl.style.color = 'red';
            feedbackEl.style.marginTop = '10px';
            loginForm.appendChild(feedbackEl);
        }
        feedbackEl.textContent = message;
    }
});