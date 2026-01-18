document.addEventListener('DOMContentLoaded', () => {
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabLinks.forEach(link => {
        link.addEventListener('click', () => {
            const tabId = link.dataset.tab;

            tabLinks.forEach(l => l.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));

            link.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    const postForm = document.getElementById('post-review-form');
    const postResponseEl = document.getElementById('post-review-response');
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(postForm);
        const data = {
            band_name: formData.get('band_name'),
            sender: formData.get('sender'),
            review: formData.get('review'),
            rating: parseInt(formData.get('rating'), 10)
        };

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/review/', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onload = function() {
            postResponseEl.textContent = xhr.responseText;
            postResponseEl.classList.remove('error');
            if (xhr.status < 200 || xhr.status >= 300) {
                postResponseEl.classList.add('error');
            }
        };
        xhr.onerror = function() {
            postResponseEl.textContent = 'An error occurred during the request.';
            postResponseEl.classList.add('error');
        };
        xhr.send(JSON.stringify(data));
    });

    const getForm = document.getElementById('get-reviews-form');
    const getResponseEl = document.getElementById('get-reviews-response');
    getForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const bandName = document.getElementById('get-band-name').value;
        const ratingFrom = document.getElementById('get-rating-from').value;
        const ratingTo = document.getElementById('get-rating-to').value;
        
        let url = `/reviews/${encodeURIComponent(bandName)}`;
        const params = new URLSearchParams();
        if (ratingFrom) {
            params.append('ratingFrom', ratingFrom);
        }
        if (ratingTo) {
            params.append('ratingTo', ratingTo);
        }
        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        const xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onload = function() {
            getResponseEl.textContent = xhr.responseText;
            getResponseEl.classList.remove('error');
            if (xhr.status < 200 || xhr.status >= 300) {
                getResponseEl.classList.add('error');
            }
        };
        xhr.onerror = function() {
            getResponseEl.textContent = 'An error occurred during the request.';
            getResponseEl.classList.add('error');
        };
        xhr.send();
    });

    const putForm = document.getElementById('put-status-form');
    const putResponseEl = document.getElementById('put-status-response');
    putForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const reviewId = document.getElementById('put-review-id').value;
        const status = document.getElementById('put-status').value;
        
        const url = `/reviewStatus/${encodeURIComponent(reviewId)}/${encodeURIComponent(status)}`;

        const xhr = new XMLHttpRequest();
        xhr.open('PUT', url, true);
        xhr.onload = function() {
            putResponseEl.textContent = xhr.responseText;
            putResponseEl.classList.remove('error');
            if (xhr.status < 200 || xhr.status >= 300) {
                putResponseEl.classList.add('error');
            }
        };
        xhr.onerror = function() {
            putResponseEl.textContent = 'An error occurred during the request.';
            putResponseEl.classList.add('error');
        };
        xhr.send();
    });

    const deleteForm = document.getElementById('delete-review-form');
    const deleteResponseEl = document.getElementById('delete-review-response');
    deleteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const reviewId = document.getElementById('delete-review-id').value;
        
        const url = `/reviewDeletion/${encodeURIComponent(reviewId)}`;

        const xhr = new XMLHttpRequest();
        xhr.open('DELETE', url, true);
        xhr.onload = function() {
            deleteResponseEl.textContent = xhr.responseText;
            deleteResponseEl.classList.remove('error');
            if (xhr.status < 200 || xhr.status >= 300) {
                deleteResponseEl.classList.add('error');
            }
        };
        xhr.onerror = function() {
            deleteResponseEl.textContent = 'An error occurred during the request.';
            deleteResponseEl.classList.add('error');
        };
        xhr.send();
    });
});
