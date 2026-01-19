document.addEventListener('DOMContentLoaded', () => {
    const adminLoginForm = document.getElementById('admin-login-form');

    if(adminLoginForm) {
        adminLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = adminLoginForm.elements.username.value;
            const password = adminLoginForm.elements.password.value;
            let feedbackEl = document.getElementById('login-feedback');
            if (feedbackEl) feedbackEl.remove();

            if (!username || !password) {
                displayLoginError('Username and password are required.');
                return;
            }

            try {
                const response = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password }),
                });

                const result = await response.json();

                if (response.ok) {
                    window.location.href = 'admin_dashboard.html';
                } else {
                    displayLoginError(result.message || 'Login failed.');
                }
            } catch (error) {
                displayLoginError('An unexpected network error occurred.');
            }
        });
    }

    function displayLoginError(message) {
        let feedbackEl = document.getElementById('login-feedback');
        if (!feedbackEl) {
            feedbackEl = document.createElement('div');
            feedbackEl.id = 'login-feedback';
            feedbackEl.style.color = 'red';
            feedbackEl.style.marginTop = '10px';
            adminLoginForm.appendChild(feedbackEl);
        }
        feedbackEl.textContent = message;
    }
});
