document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('review-form');
    const responseMessage = document.getElementById('response-message');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = {
            band_name: formData.get('band_name'),
            sender: formData.get('sender'),
            review: formData.get('review'),
            rating: parseInt(formData.get('rating'), 10)
        };

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/review/', true);
        xhr.setRequestHeader('Content-Type', 'application/json');

        xhr.onload = function () {
            const result = JSON.parse(xhr.responseText);

            if (xhr.status >= 200 && xhr.status < 300) {
                responseMessage.textContent = result.message || 'Review submitted successfully';
                responseMessage.style.color = 'limegreen'; // green color for success
                responseMessage.style.marginTop = '15px'; // needs margin because it sticks to the button else
                form.reset();
            } else {
                responseMessage.textContent = result.message || 'Failed to submit review';
                responseMessage.style.color = 'red';
            }
        };

        xhr.onerror = function () {
            responseMessage.textContent = 'An error occurred.';
            responseMessage.style.color = 'red';
            console.error('Error:', xhr.statusText);
        };

        xhr.send(JSON.stringify(data));
    });
});

