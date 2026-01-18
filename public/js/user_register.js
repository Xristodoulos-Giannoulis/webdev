document.addEventListener('DOMContentLoaded', () => { 
    const form = document.getElementById('registerForm'); 
    if (!form) {
        return; // Exit if form is not found
    }

    const addressInput = document.getElementById('address');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const telephoneInput = document.getElementById('phone');

    const debounce = (func, delay) => { //
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    };

    const displayFeedback = (inputElement, message, isError = false) => {
        let feedbackElement = document.getElementById(inputElement.id + '-feedback');
        if (!feedbackElement) {
            feedbackElement = document.createElement('div');
            feedbackElement.id = inputElement.id + '-feedback';
            feedbackElement.classList.add('feedback-message');
            inputElement.parentNode.insertBefore(feedbackElement, inputElement.nextSibling);
        }
        feedbackElement.textContent = message;
        feedbackElement.style.color = isError ? 'red' : 'limegreen';
    };

    const checkUniqueness = (field, value, inputElement) => {
        if (!value) {
            displayFeedback(inputElement, '', false);
            inputElement.setCustomValidity('');
            return;
        }

        const xhr = new XMLHttpRequest();
        xhr.onload = function() {
            if (xhr.readyState === 4 && xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                const message = `This ${field} is already taken.`;

                if (data.exists) {
                    displayFeedback(inputElement, message, true);
                    inputElement.setCustomValidity(message);
                } else {
                    const successMessage = (field === 'username' || field === 'email') ? `This ${field} is available.` : '';
                    displayFeedback(inputElement, successMessage, false);
                    inputElement.setCustomValidity('');
                }
            } else {
                const errorMessage = `Error checking ${field}.`;
                displayFeedback(inputElement, errorMessage, true);
                inputElement.setCustomValidity(errorMessage);
            }
        };
        xhr.onerror = function() {
            console.error('Error during uniqueness check: Network Error');
            const errorMessage = `Error checking ${field}.`;
            displayFeedback(inputElement, errorMessage, true);
            inputElement.setCustomValidity(errorMessage);
        };

        xhr.open('POST', '/api/check-uniqueness');
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.send(JSON.stringify({ field, value }));
    };

    usernameInput.addEventListener('input', debounce(() => checkUniqueness('username', usernameInput.value, usernameInput), 500));
    emailInput.addEventListener('input', debounce(() => checkUniqueness('email', emailInput.value, emailInput), 500));

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        setTimeout(() => {
            if (!form.checkValidity()) {
                event.stopPropagation();
                alert('There are errors in the form. Please correct them.');
                return;
            }

            const formData = new FormData(form);
            const userData = {};
            formData.forEach((value, key) => {
                userData[key] = value;
            });

            if (addressInput && addressInput.dataset.lat && addressInput.dataset.lon) {
                userData.lat = parseFloat(addressInput.dataset.lat);
                userData.lon = parseFloat(addressInput.dataset.lon);
            } else {
                userData.lat = 38.246433;
                userData.lon = 21.734371;
            }

            delete userData['confirm-password'];

            const xhr = new XMLHttpRequest();
            xhr.onload = function() {
                try {
                    const responseData = JSON.parse(xhr.responseText);
                    if (xhr.status >= 200 && xhr.status < 300) {
                        alert(responseData.message);
                    } else {
                        alert(`Registration failed: ${responseData.message}`);
                    }
                } catch (e) {
                     alert('An unknown error occurred during registration.');
                }
            };
            xhr.onerror = function() {
                console.error('Unknown error:', 'Network Error');
                alert('An error occurred.');
            };

            xhr.open('POST', '/api/register/user');
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.send(JSON.stringify(userData));

        }, 100); 
    });
});