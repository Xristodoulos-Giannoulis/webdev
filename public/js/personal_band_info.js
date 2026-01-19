document.addEventListener('DOMContentLoaded', () => {
    let band;

    // --- DOM References ---
    const backButton = document.getElementById('back-btn');

    // Fetch data immediately on page load
    fetchBandData();

    // --- Event Listeners ---
    if (backButton) {
        backButton.addEventListener('click', () => {
            window.location.href = './band_dashboard.html'; // Navigate back to band dashboard
        });
    }

    function fetchBandData() {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', '/api/band/me', true);
        xhr.withCredentials = true;
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    band = JSON.parse(xhr.responseText);
                    populateBandData(band);
                } catch (e) {
                    console.error('Error parsing band data:', e);
                    alert('An error occurred while displaying your information.');
                }
            } else {
                // If not logged in as a band, redirect to admin_login.html as per original login.js flow for bands
                window.location.href = '../html/admin_login.html'; // Assuming this is the correct redirect for non-logged-in bands
            }
        };
        xhr.onerror = function() {
            console.error('Failed to fetch band information.');
            alert('An error occurred. Redirecting to login page.');
            window.location.href = '../html/admin_login.html'; // Assuming this is the correct redirect
        };
        xhr.send();
    }

    function populateBandData(b) {
        document.getElementById('username').textContent = b.username;
        document.getElementById('email').textContent = b.email;
        document.getElementById('band_name').textContent = b.band_name;
        document.getElementById('music_genres').textContent = b.music_genres;
        document.getElementById('band_description').textContent = b.band_description;
        document.getElementById('members_number').textContent = b.members_number;
        document.getElementById('foundedYear').textContent = b.foundedYear;
        document.getElementById('band_city').textContent = b.band_city;
        document.getElementById('telephone').textContent = b.telephone;
        document.getElementById('webpage').textContent = b.webpage || 'N/A';
    }

    // Inline editing functionality
    document.querySelectorAll('.edit-btn').forEach(editButton => {
        editButton.addEventListener('click', () => {
            if (!band) return;

            const field = editButton.dataset.field;
            const infoItem = editButton.closest('.info-item');
            const p = infoItem.querySelector('p');
            const originalValue = band[field];

            let input;
            if (field === 'band_description') {
                input = document.createElement('textarea');
                input.value = originalValue;
            } else if (field === 'foundedYear' || field === 'members_number') {
                input = document.createElement('input');
                input.type = 'number';
                input.value = originalValue;
            } else {
                input = document.createElement('input');
                input.type = 'text';
                input.value = originalValue;
            }

            p.style.display = 'none';
            infoItem.querySelector('div').appendChild(input);
            input.focus();

            const saveBtn = document.createElement('button');
            saveBtn.textContent = 'Save';
            saveBtn.classList.add('save-btn', 'btn');
            
            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.classList.add('cancel-btn', 'btn');
            
            editButton.style.display = 'none';
            
            const buttonContainer = editButton.parentNode;
            buttonContainer.appendChild(saveBtn);
            buttonContainer.appendChild(cancelBtn);

            const restoreView = () => {
                p.style.display = 'block';
                input.remove();
                saveBtn.remove();
                cancelBtn.remove();
                editButton.style.display = 'inline-block';
            };

            cancelBtn.addEventListener('click', restoreView); 

            saveBtn.addEventListener('click', () => {
                const newValue = input.value;
                
                const updateXhr = new XMLHttpRequest();
                updateXhr.open('PUT', '/api/band/me', true);
                updateXhr.setRequestHeader('Content-Type', 'application/json');
                updateXhr.withCredentials = true;

                updateXhr.onload = function() {
                    if (updateXhr.status >= 200 && updateXhr.status < 300) {
                        const updatedBand = JSON.parse(updateXhr.responseText);
                        band = updatedBand; 

                        p.textContent = newValue || (field === 'webpage' ? 'N/A' : '');
                        restoreView();
                    } else {
                        const errorData = JSON.parse(updateXhr.responseText);
                        alert(`Failed to save changes: ${errorData.message}`);
                    }
                }
                updateXhr.onerror = function() {
                    alert('An error occurred while saving.');
                }
                updateXhr.send(JSON.stringify({ [field]: newValue }));
            });
        });
    });
});
