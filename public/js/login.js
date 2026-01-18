document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('login-btn');
    const initialActions = document.getElementById('initial-actions');
    const welcomeText = document.getElementById('welcome-text');
    const loginContainer = document.getElementById('login-container');
    const loginForm = document.getElementById('login-form');
    const profileContainer = document.getElementById('profile-container');
    const reviewActions = document.getElementById('review-actions');
    const testActions = document.getElementById('test-actions');
    const loginBackContainer = document.getElementById('login-back-container');
    const loginBackBtn = document.getElementById('login-back-btn');

    function showInitialView() { //takes care so that UI looks as initial state (welcome, not login or profile)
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
    }

    function showLoginView() { //how it looks when login is clicked
        if (initialActions) initialActions.classList.add('hidden');
        if (reviewActions) reviewActions.classList.add('hidden');
        if (testActions) testActions.classList.add('hidden');
        if (welcomeText) welcomeText.textContent = 'User Login';
        if (loginContainer) loginContainer.classList.remove('hidden');
        if (loginBackContainer) loginBackContainer.classList.remove('hidden');
    }

    function showProfileView(username) { //after login, shows profile view with options
        if (welcomeText) welcomeText.classList.add('hidden');
        if (loginContainer) loginContainer.classList.add('hidden');
        if (loginBackContainer) loginBackContainer.classList.add('hidden');
        if (initialActions) initialActions.classList.add('hidden');
        if (reviewActions) reviewActions.classList.add('hidden');
        if (testActions) testActions.classList.add('hidden');
        if (profileContainer) {
            profileContainer.innerHTML = `
                <h2>Welcome, ${username}!</h2>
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
            profileContainer.classList.remove('hidden');

            // New buttons need their event listeners
            document.getElementById('logout-btn').addEventListener('click', handleLogout);
            document.getElementById('check-info-btn').addEventListener('click', handleCheckInfo);
        }
    }

    // Event Listeners
    if (loginBtn) { //if login button exists, add event listener to show login view
        loginBtn.addEventListener('click', showLoginView);
    }
    
    if (loginBackBtn) { //if back button exists (if we are in login form), add event listener to go back to initial view
        loginBackBtn.addEventListener('click', showInitialView);
    }

    if (loginForm) { //if login form exists, add event listener for submission
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            
            //login form, 
            const username = loginForm.elements.username.value;
            const password = loginForm.elements.password.value;
            let feedbackEl = document.getElementById('login-feedback');
            if (feedbackEl) feedbackEl.remove();

            if (!username || !password) {
                displayLoginError('Username and password are required.');
                return;
            }

            const xhr = new XMLHttpRequest();
            xhr.onload = function () {
                if (xhr.readyState === 4 && xhr.status === 200) {
                    const user = JSON.parse(xhr.responseText);
                    showProfileView(user.username);
                } else {
                    const errorData = JSON.parse(xhr.responseText);
                    displayLoginError(errorData.error || 'User not exists or incorrect password');
                }
            };
            
            xhr.onerror = function () {
                displayLoginError('An unexpected network error occurred.');
            };

            const data = `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
            xhr.open('GET', `/users/details?${data}`);
            xhr.setRequestHeader('Content-Type','application/json');
            xhr.send();
        });
    }

    function handleLogout() {
        const xhr = new XMLHttpRequest();
        xhr.onload = function () {
            if (xhr.readyState === 4 && xhr.status === 200) {
                showInitialView(); // Reset UI to the very beginning
            } else {
                try {
                    const data = JSON.parse(xhr.responseText);
                    alert(`Logout failed: ${data.message}`);
                } catch (e) {
                    alert('Error during logout.');
                }
            }
        };
        xhr.onerror = function () {
            alert('Error during logout.');
        };

        xhr.open('POST', '/api/logout');
        xhr.send();
    }

    function handleCheckInfo() {
        window.location.href = 'html/personal_info.html';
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