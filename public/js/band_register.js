document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registerForm');

    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const telephoneInput = document.getElementById('phone');
    const bandNameInput = document.getElementById('firstname');

    const debounce = (func, delay) => { //to limit the speed at which function is called (used a bit of gen ai but mostly to understand)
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

    //Uniqueness check actual logic
    const checkUniqueness = (field, value, inputElement) => {
        if (!value) {
            displayFeedback(inputElement, '', false);
            inputElement.setCustomValidity('');
            return;
        }

        const xhr = new XMLHttpRequest();
        //here we could do onreadystatechange but onload is simpler
        xhr.onload = function() {//deciding what to do with response
        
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

        xhr.open('POST', '/api/check-uniqueness'); //setting up request
        xhr.setRequestHeader('Content-Type', 'application/json'); //and its' headder
        xhr.send(JSON.stringify({ field, value })); //actually sending it
    };

    // Event listeners for each input field
    usernameInput.addEventListener('input', debounce(() => checkUniqueness('username', usernameInput.value, usernameInput), 500));
    emailInput.addEventListener('input', debounce(() => checkUniqueness('email', emailInput.value, emailInput), 500));
    telephoneInput.addEventListener('blur', () => checkUniqueness('telephone', telephoneInput.value, telephoneInput));
    bandNameInput.addEventListener('blur', () => checkUniqueness('band_name', bandNameInput.value, bandNameInput));

    // Actual form submission
    form.addEventListener('submit', (event) => {
        event.preventDefault(); //no page reload

        setTimeout(() => {
            if (!form.checkValidity()) { //checking if form is valid, HTML5 validation-mechanism
                event.stopPropagation();
                alert('Please correct the errors before submitting.');
                return;
            }

            const formData = new FormData(form);
            const bandData = {};
            formData.forEach((value, key) => {
                bandData[key] = value;
            });
            
            delete bandData['confirm-password'];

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
                console.error('Network or Request Error:', 'Network Error');
                alert('An error occurred during registration.');
            };

            xhr.open('POST', '/api/register/band');
            xhr.setRequestHeader('Content-Type', 'application/json'); //application/json means we are sending json data
            xhr.send(JSON.stringify(bandData));
        }, 100);
    });
});