document.addEventListener('DOMContentLoaded', () => {
    // --- Get DOM Elements ---
    const profileHeader = document.getElementById('profile-header');
    const upcomingEventsContainer = document.getElementById('upcoming-events');
    const pastEventsContainer = document.getElementById('past-events');
    const reviewsList = document.getElementById('reviews-list');
    const reviewActionContainer = document.getElementById('review-action-container');
    const homeLink = document.getElementById('home-link');

    // --- Get Band Name from URL ---
    const urlParams = new URLSearchParams(window.location.search);
    const bandName = urlParams.get('band_name');

    if (!bandName) {
        if (profileHeader) profileHeader.innerHTML = '<h1>Band not found in URL</h1>';
        return;
    }

    // --- Fetch All Data in Parallel ---
    Promise.all([
        fetch(`/api/band/${encodeURIComponent(bandName)}/profile`).then(res => res.json()),
        fetch(`/api/band/${encodeURIComponent(bandName)}/events`).then(res => res.json()),
        fetch(`/reviews/${encodeURIComponent(bandName)}`).then(res => res.json()),
        fetch('/api/session-check').then(res => res.json())
    ])
    .then(([profile, events, reviews, session]) => {
        renderProfileHeader(profile);
        renderEvents(events);
        renderReviews(reviews);
        renderReviewButton(session, bandName);
        setHomeButtonLink(session); // Set the home button link
    })
    .catch(error => {
        console.error('Error fetching band data:', error);
        if (profileHeader) profileHeader.innerHTML = '<h1>Error loading profile</h1><p>Could not fetch data for this band.</p>';
    });

    // --- Render Functions ---

    function setHomeButtonLink(session) {
        if (homeLink) {
            let targetHref = '../index.html'; // Default for visitors
            if (session && session.user) {
                // For any logged-in user (band or regular user), the home button should go to index.html
                // index.html will then handle redirection to the appropriate dashboard if logged in.
                targetHref = '../index.html'; 
            }
            homeLink.href = targetHref;
        }
    }

    function renderProfileHeader(profile) {
        if (!profileHeader) return;
        if (!profile || profile.message) {
            profileHeader.innerHTML = `<h1>${bandName}</h1><p>This band has not set up a profile yet.</p>`;
            return;
        }

        let photoHtml = '';
        if (profile.photo) {
            photoHtml = `<img src="${profile.photo}" alt="${profile.band_name}" class="profile-photo">`;
        }

        profileHeader.innerHTML = `
            ${photoHtml}
            <div class="profile-info">
                <h1>${profile.band_name}</h1>
                <p class="genres">Genres: ${profile.music_genres || 'N/A'}</p>
                <p class="description">${profile.band_description || 'No description available.'}</p>
                <div class="details">
                    <span>Founded: ${profile.foundedYear || 'N/A'}</span>
                    <span>Members: ${profile.members_number || 'N/A'}</span>
                    <span>City: ${profile.band_city || 'N/A'}</span>
                    ${profile.webpage ? `<span><a href="${profile.webpage}" target="_blank">Website</a></span>` : ''}
                </div>
            </div>
        `;
    }

    function renderEvents(events) {
        if (!upcomingEventsContainer || !pastEventsContainer) return;

        upcomingEventsContainer.innerHTML = '';
        pastEventsContainer.innerHTML = '';

        if (!events || events.length === 0) {
            upcomingEventsContainer.innerHTML = '<p>No upcoming events.</p>';
            pastEventsContainer.innerHTML = '<p>No past events.</p>';
            return;
        }

        const now = new Date();
        let upcomingCount = 0;
        let pastCount = 0;

        events.sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime));

        events.forEach(event => {
            const eventDate = new Date(event.event_datetime);
            const isUpcoming = eventDate >= now;

            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';

            if (event.event_privacy === 'private') {
                 eventCard.innerHTML = `
                    <h4>Private Event</h4>
                    <p class="date">${eventDate.toLocaleDateString()}</p>
                    <p class="status">${isUpcoming ? 'Upcoming' : 'Completed'}</p>
                `;
            } else {
                 eventCard.innerHTML = `
                    <h4>${event.event_type}</h4>
                    <p class="date">${eventDate.toLocaleString()}</p>
                    <p class="location">${event.event_address}, ${event.event_city}</p>
                    <p class="description">${event.event_description}</p>
                    <p class="price">Price: ${event.participants_price > 0 ? `${event.participants_price} €` : 'Free'}</p>
                `;
            }

            if (isUpcoming) {
                upcomingEventsContainer.appendChild(eventCard);
                upcomingCount++;
            } else {
                pastEventsContainer.appendChild(eventCard);
                pastCount++;
            }
        });

        if (upcomingCount === 0) {
            upcomingEventsContainer.innerHTML = '<p>No upcoming events.</p>';
        }
        if (pastCount === 0) {
            pastEventsContainer.innerHTML = '<p>No past events.</p>';
        }
    }

    function renderReviews(reviews) {
        if (!reviewsList) return;

        reviewsList.innerHTML = '';

        if (!reviews || reviews.length === 0) {
            reviewsList.innerHTML = '<p>No reviews yet.</p>';
            return;
        }

        reviews.forEach(review => {
            const reviewCard = document.createElement('div');
            reviewCard.className = 'review-card';
            const ratingText = `${review.rating}/5`; // Changed from stars to number

            reviewCard.innerHTML = `
                <div class="review-header">
                    <span class="review-sender">${review.sender}</span>
                    <span class="review-rating">${ratingText}</span>
                </div>
                <p class="review-body">${review.review}</p>
                <p class="review-date">${new Date(review.date_time).toLocaleDateString()}</p>
            `;
            reviewsList.appendChild(reviewCard);
        });
    }

    function renderReviewButton(session, bandName) {
        if (!reviewActionContainer) return;

        if (session && session.user && session.user.type === 'user') {
            const reviewButton = document.createElement('a');
            reviewButton.href = `review.html?band_name=${encodeURIComponent(bandName)}`;
            reviewButton.className = 'btn';
            reviewButton.textContent = 'Leave a Review';
            reviewActionContainer.appendChild(reviewButton);
        }
    }
});