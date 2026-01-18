// valid_geo.js
(function() {
    const form = document.getElementById('registerForm');
    if (!form) {
        return; // Exit if form is not found on the page
    }

    const countryInput = document.getElementById('country');
    const cityInput = document.getElementById('city');
    const addressInput = document.getElementById('address');

    let geoMsg = document.getElementById('geoMsg');
    if (!geoMsg) {
        geoMsg = document.createElement('div');
        geoMsg.id = 'geoMsg';
        geoMsg.setAttribute('aria-live', 'polite');
        addressInput.parentNode.insertBefore(geoMsg, addressInput.nextSibling);
    }

    function getFullAddress() {
        const country = countryInput.value.trim();
        const city = cityInput.value.trim();
        const street = addressInput.value.trim();
        return { country, city, street };
    }

    function verifyAddress() {
        const { country, city, street } = getFullAddress();
        if (!country || !city || !street) {
            geoMsg.textContent = 'Συμπληρώστε όλα τα πεδία διεύθυνσης';
            geoMsg.style.color = 'red';
            return;
        }

        const url = `https://forward-reverse-geocoding.p.rapidapi.com/v1/forward?format=json&street=${encodeURIComponent(street)}&city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&limit=1&addressdetails=1`;

        console.log('Sending request to geocoding API with address:');
        console.log(`Street: "${street}", City: "${city}", Country: "${country}"`);
        console.log('Full API URL:', url);

        const xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.setRequestHeader('X-RapidAPI-Host', 'forward-reverse-geocoding.p.rapidapi.com');
        xhr.setRequestHeader('X-RapidAPI-Key', 'ad36e361e4msh15fe1b0e89870a4p1a5f6bjsn6183d7a421dd');

        xhr.onload = function () {
            console.log('HTTP status:', xhr.status);

            if (xhr.status >= 200 && xhr.status < 400) {
                const data = JSON.parse(xhr.responseText);
                console.log('API response:', data);

                if (!data || !Array.isArray(data) || data.length === 0) {
                    geoMsg.textContent = 'Η διεύθυνση δεν βρέθηκε';
                    geoMsg.style.color = 'red';
                    console.error('No results returned from geocoding API for address:', street, city, country);
                    return;
                }

                const firstResult = data[0];
                if (!firstResult || !firstResult.lat || !firstResult.lon || !firstResult.address) {
                    geoMsg.textContent = 'Η διεύθυνση δεν βρέθηκε';
                    geoMsg.style.color = 'red';
                    console.error('First result missing lat/lon/address:', firstResult);
                    return;
                }

                const lat = firstResult.lat;
                const lon = firstResult.lon;
                const resultCountry = firstResult.address.country || '';

                console.log('First API result:', firstResult);

                if (resultCountry.toLowerCase() !== 'greece') {
                    geoMsg.textContent = 'Η υπηρεσία είναι διαθέσιμη μόνο στην Ελλάδα';
                    geoMsg.style.color = 'red';
                    return;
                }

                geoMsg.textContent = 'Η διεύθυνση επαληθεύτηκε!';
                geoMsg.style.color = 'limegreen';
                console.log(`Verified address: lat=${lat}, lon=${lon}`);

                addressInput.dataset.lat = lat;
                addressInput.dataset.lon = lon;
                updateMap();

            } else {
                console.error('Request failed with status:', xhr.status, xhr.statusText);
                geoMsg.textContent = 'Σφάλμα κατά την επικοινωνία με την υπηρεσία γεωκωδικοποίησης';
                geoMsg.style.color = 'red';
            }
        };

        xhr.onerror = function () {
            console.error('Error in verifyAddress():');
            geoMsg.textContent = 'Σφάλμα κατά την επαλήθευση της διεύθυνσης';
            geoMsg.style.color = 'red';
        };

        xhr.send();
    }

    function handleSubmit(e) {
        e.preventDefault();
        verifyAddress();
    }

    form.addEventListener('submit', handleSubmit);

    function handleAddressEnter(e) {
        if (e.key === 'Enter') {
            e.preventDefault(); // Prevent form submission
            verifyAddress();
        }
    }

    countryInput.addEventListener('keydown', handleAddressEnter);
    cityInput.addEventListener('keydown', handleAddressEnter);
    addressInput.addEventListener('keydown', handleAddressEnter);

})();


(function() {
    let markers;
    const mapButton = document.getElementById('map_button');
    const mapDiv = document.getElementById('Map');
    let mapInitialized = false;
    let mapShown = false;
    let map; // store map reference globally in this closure
    const addressInput = document.getElementById('address');

    function updateMap() {
        const lat = parseFloat(addressInput.dataset.lat);
        const lon = parseFloat(addressInput.dataset.lon);

        if (!mapInitialized) return; // Map not ready yet

        // Clear old markers
        markers.clearMarkers();

        // Convert coordinates
        const fromProjection = new OpenLayers.Projection("EPSG:4326");
        const toProjection   = new OpenLayers.Projection("EPSG:900913");
        const position = new OpenLayers.LonLat(lon, lat).transform(fromProjection, toProjection);

        // Add new marker
        const marker = new OpenLayers.Marker(position);
        markers.addMarker(marker);

        // Center map
        map.setCenter(position, 15);
        console.log(`Marker updated → lat:${lat}, lon:${lon}`);
    }

    window.updateMap = updateMap;


    mapButton.addEventListener('click', function() {
        // Show the map div
        if (mapShown) {
            mapDiv.style.display = 'none';
            mapShown = false;
            return; // Exit early if hiding map
        } else {
            mapDiv.style.display = 'block';
            mapShown = true;
        }
        // Initialize the map only once
        if (!mapInitialized) {
            map = new OpenLayers.Map("Map");
            const mapnik = new OpenLayers.Layer.OSM();
            map.addLayer(mapnik);

            markers = new OpenLayers.Layer.Markers("Markers");
            map.addLayer(markers);

            mapInitialized = true;
        }

        // Now update marker & center if we have coordinates
        const lat = parseFloat(addressInput.dataset.lat);
        const lon = parseFloat(addressInput.dataset.lon);
        if (!isNaN(lat) && !isNaN(lon)) {
            updateMap();
        } else {
            // Default center (Athens)
            const fromProjection = new OpenLayers.Projection("EPSG:4326");
            const toProjection   = new OpenLayers.Projection("EPSG:900913");
            const position       = new OpenLayers.LonLat(23.7275, 37.9838).transform(fromProjection, toProjection);
            map.setCenter(position, 6);
        }

    });


})();