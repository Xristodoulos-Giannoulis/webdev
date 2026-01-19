document.addEventListener('DOMContentLoaded', () => {
    let user;

    const countries = [
        { name: 'Select a country!', value: '' },
        { name: 'Afghanistan', value: 'AF' }, { name: 'Åland Islands', value: 'AX' }, { name: 'Albania', value: 'AL' },
        { name: 'Algeria', value: 'DZ' }, { name: 'American Samoa', value: 'AS' }, { name: 'Andorra', value: 'AD' },
        { name: 'Angola', value: 'AO' }, { name: 'Anguilla', value: 'AI' }, { name: 'Antarctica', value: 'AQ' },
        { name: 'Antigua and Barbuda', value: 'AG' }, { name: 'Argentina', value: 'AR' }, { name: 'Armenia', value: 'AM' },
        { name: 'Aruba', value: 'AW' }, { name: 'Australia', value: 'AU' }, { name: 'Austria', value: 'AT' },
        { name: 'Azerbaijan', value: 'AZ' }, { name: 'Bahamas', value: 'BS' }, { name: 'Bahrain', value: 'BH' },
        { name: 'Bangladesh', value: 'BD' }, { name: 'Barbados', value: 'BB' }, { name: 'Belarus', value: 'BY' },
        { name: 'Belgium', value: 'BE' }, { name: 'Belize', value: 'BZ' }, { name: 'Benin', value: 'BJ' },
        { name: 'Bermuda', value: 'BM' }, { name: 'Bhutan', value: 'BT' }, { name: 'Bolivia (Plurinational State of)', value: 'BO' },
        { name: 'Bosnia and Herzegovina', value: 'BA' }, { name: 'Botswana', value: 'BW' }, { name: 'Bouvet Island', value: 'BV' },
        { name: 'Brazil', value: 'BR' }, { name: 'British Indian Ocean Territory', value: 'IO' }, { name: 'Brunei Darussalam', value: 'BN' },
        { name: 'Bulgaria', value: 'BG' }, { name: 'Burkina Faso', value: 'BF' }, { name: 'Burundi', value: 'BI' },
        { name: 'Cabo Verde', value: 'CV' }, { name: 'Cambodia', value: 'KH' }, { name: 'Cameroon', value: 'CM' },
        { name: 'Canada', value: 'CA' }, { name: 'Caribbean Netherlands', value: 'BQ' }, { name: 'Cayman Islands', value: 'KY' },
        { name: 'Central African Republic', value: 'CF' }, { name: 'Chad', value: 'TD' }, { name: 'Chile', value: 'CL' },
        { name: 'China', value: 'CN' }, { name: 'Christmas Island', value: 'CX' }, { name: 'Cocos (Keeling) Islands', value: 'CC' },
        { name: 'Colombia', value: 'CO' }, { name: 'Comoros', value: 'KM' }, { name: 'Congo', value: 'CG' },
        { name: 'Congo, Democratic Republic of the', value: 'CD' }, { name: 'Cook Islands', value: 'CK' }, { name: 'Costa Rica', value: 'CR' },
        { name: 'Croatia', value: 'HR' }, { name: 'Cuba', value: 'CU' }, { name: 'Curaçao', value: 'CW' },
        { name: 'Cyprus', value: 'CY' }, { name: 'Czech Republic', value: 'CZ' }, { name: 'Côte d\'Ivoire', value: 'CI' },
        { name: 'Denmark', value: 'DK' }, { name: 'Djibouti', value: 'DJ' }, { name: 'Dominica', value: 'DM' },
        { name: 'Dominican Republic', value: 'DO' }, { name: 'Ecuador', value: 'EC' }, { name: 'Egypt', value: 'EG' },
        { name: 'El Salvador', value: 'SV' }, { name: 'Equatorial Guinea', value: 'GQ' }, { name: 'Eritrea', value: 'ER' },
        { name: 'Estonia', value: 'EE' }, { name: 'Eswatini (Swaziland)', value: 'SZ' }, { name: 'Ethiopia', value: 'ET' },
        { name: 'Falkland Islands (Malvinas)', value: 'FK' }, { name: 'Faroe Islands', value: 'FO' }, { name: 'Fiji', value: 'FJ' },
        { name: 'Finland', value: 'FI' }, { name: 'France', value: 'FR' }, { name: 'French Guiana', value: 'GF' },
        { name: 'French Polynesia', value: 'PF' }, { name: 'French Southern Territories', value: 'TF' }, { name: 'Gabon', value: 'GA' },
        { name: 'Gambia', value: 'GM' }, { name: 'Georgia', value: 'GE' }, { name: 'Germany', value: 'DE' },
        { name: 'Ghana', value: 'GH' }, { name: 'Gibraltar', value: 'GI' }, { name: 'Greece', value: 'GR' },
        { name: 'Greenland', value: 'GL' }, { name: 'Grenada', value: 'GD' }, { name: 'Guadeloupe', value: 'GP' },
        { name: 'Guam', value: 'GU' }, { name: 'Guatemala', value: 'GT' }, { name: 'Guernsey', value: 'GG' },
        { name: 'Guinea', value: 'GN' }, { name: 'Guinea-Bissau', value: 'GW' }, { name: 'Guyana', value: 'GY' },
        { name: 'Haiti', value: 'HT' }, { name: 'Heard Island and Mcdonald Islands', value: 'HM' }, { name: 'Honduras', value: 'HN' },
        { name: 'Hong Kong', value: 'HK' }, { name: 'Hungary', value: 'HU' }, { name: 'Iceland', value: 'IS' },
        { name: 'India', value: 'IN' }, { name: 'Indonesia', value: 'ID' }, { name: 'Iran', value: 'IR' },
        { name: 'Iraq', value: 'IQ' }, { name: 'Ireland', value: 'IE' }, { name: 'Isle of Man', value: 'IM' },
        { name: 'Israel', value: 'IL' }, { name: 'Italy', value: 'IT' }, { name: 'Jamaica', value: 'JM' },
        { name: 'Japan', value: 'JP' }, { name: 'Jersey', value: 'JE' }, { name: 'Jordan', value: 'JO' },
        { name: 'Kazakhstan', value: 'KZ' }, { name: 'Kenya', value: 'KE' }, { name: 'Kiribati', value: 'KI' },
        { name: 'Korea, North', value: 'KP' }, { name: 'Korea, South', value: 'KR' }, { name: 'Kosovo', value: 'XK' },
        { name: 'Kuwait', value: 'KW' }, { name: 'Kyrgyzstan', value: 'KG' }, { name: 'Lao People\'s Democratic Republic', value: 'LA' },
        { name: 'Latvia', value: 'LV' }, { name: 'Lebanon', value: 'LB' }, { name: 'Lesotho', value: 'LS' },
        { name: 'Liberia', value: 'LR' }, { name: 'Libya', value: 'LY' }, { name: 'Liechtenstein', value: 'LI' },
        { name: 'Lithuania', value: 'LT' }, { name: 'Luxembourg', value: 'LU' }, { name: 'Macao', value: 'MO' },
        { name: 'Macedonia North', value: 'MK' }, { name: 'Madagascar', value: 'MG' }, { name: 'Malawi', value: 'MW' },
        { name: 'Malaysia', value: 'MY' }, { name: 'Maldives', value: 'MV' }, { name: 'Mali', value: 'ML' },
        { name: 'Malta', value: 'MT' }, { name: 'Marshall Islands', value: 'MH' }, { name: 'Martinique', value: 'MQ' },
        { name: 'Mauritania', value: 'MR' }, { name: 'Mauritius', value: 'MU' }, { name: 'Mayotte', value: 'YT' },
        { name: 'Mexico', value: 'MX' }, { name: 'Micronesia', value: 'FM' }, { name: 'Moldova', value: 'MD' },
        { name: 'Monaco', value: 'MC' }, { name: 'Mongolia', value: 'MN' }, { name: 'Montenegro', value: 'ME' },
        { name: 'Montserrat', value: 'MS' }, { name: 'Morocco', value: 'MA' }, { name: 'Mozambique', value: 'MZ' },
        { name: 'Myanmar (Burma)', value: 'MM' }, { name: 'Namibia', value: 'NA' }, { name: 'Nauru', value: 'NR' },
        { name: 'Nepal', value: 'NP' }, { name: 'Netherlands', value: 'NL' }, { name: 'Netherlands Antilles', value: 'AN' },
        { name: 'New Caledonia', value: 'NC' }, { name: 'New Zealand', value: 'NZ' }, { name: 'Nicaragua', value: 'NI' },
        { name: 'Niger', value: 'NE' }, { name: 'Nigeria', value: 'NG' }, { name: 'Niue', value: 'NU' },
        { name: 'Norfolk Island', value: 'NF' }, { name: 'Northern Mariana Islands', value: 'MP' }, { name: 'Norway', value: 'NO' },
        { name: 'Oman', value: 'OM' }, { name: 'Pakistan', value: 'PK' }, { name: 'Palau', value: 'PW' },
        { name: 'Palestine', value: 'PS' }, { name: 'Panama', value: 'PA' }, { name: 'Papua New Guinea', value: 'PG' },
        { name: 'Paraguay', value: 'PY' }, { name: 'Peru', value: 'PE' }, { name: 'Philippines', value: 'PH' },
        { name: 'Pitcairn Islands', value: 'PN' }, { name: 'Poland', value: 'PL' }, { name: 'Portugal', value: 'PT' },
        { name: 'Puerto Rico', value: 'PR' }, { name: 'Qatar', value: 'QA' }, { name: 'Reunion', value: 'RE' },
        { name: 'Romania', value: 'RO' }, { name: 'Russian Federation', value: 'RU' }, { name: 'Rwanda', value: 'RW' },
        { name: 'Saint Barthelemy', value: 'BL' }, { name: 'Saint Helena', value: 'SH' }, { name: 'Saint Kitts and Nevis', value: 'KN' },
        { name: 'Saint Lucia', value: 'LC' }, { name: 'Saint Martin', value: 'MF' }, { name: 'Saint Pierre and Miquelon', value: 'PM' },
        { name: 'Saint Vincent and the Grenadines', value: 'VC' }, { name: 'Samoa', value: 'WS' }, { name: 'San Marino', value: 'SM' },
        { name: 'Sao Tome and Principe', value: 'ST' }, { name: 'Saudi Arabia', value: 'SA' }, { name: 'Senegal', value: 'SN' },
        { name: 'Serbia', value: 'RS' }, { name: 'Serbia and Montenegro', value: 'CS' }, { name: 'Seychelles', value: 'SC' },
        { name: 'Sierra Leone', value: 'SL' }, { name: 'Singapore', value: 'SG' }, { name: 'Sint Maarten', value: 'SX' },
        { name: 'Slovakia', value: 'SK' }, { name: 'Slovenia', value: 'SI' }, { name: 'Solomon Islands', value: 'SB' },
        { name: 'Somalia', value: 'SO' }, { name: 'South Africa', value: 'ZA' }, { name: 'South Georgia and the South Sandwich Islands', value: 'GS' },
        { name: 'South Sudan', value: 'SS' }, { name: 'Spain', value: 'ES' }, { name: 'Sri Lanka', value: 'LK' },
        { name: 'Sudan', value: 'SD' }, { name: 'Suriname', value: 'SR' }, { name: 'Svalbard and Jan Mayen', value: 'SJ' },
        { name: 'Sweden', value: 'SE' }, { name: 'Switzerland', value: 'CH' }, { name: 'Syria', value: 'SY' },
        { name: 'Taiwan', value: 'TW' }, { name: 'Tajikistan', value: 'TJ' }, { name: 'Tanzania', value: 'TZ' },
        { name: 'Thailand', value: 'TH' }, { name: 'Timor-Leste', value: 'TL' }, { name: 'Togo', value: 'TG' },
        { name: 'Tokelau', value: 'TK' }, { name: 'Tonga', value: 'TO' }, { name: 'Trinidad and Tobago', value: 'TT' },
        { name: 'Tunisia', value: 'TN' }, { name: 'Turkey (Türkiye)', value: 'TR' }, { name: 'Turkmenistan', value: 'TM' },
        { name: 'Turks and Caicos Islands', value: 'TC' }, { name: 'Tuvalu', value: 'TV' }, { name: 'U.S. Outlying Islands', value: 'UM' },
        { name: 'Uganda', value: 'UG' }, { name: 'Ukraine', value: 'UA' }, { name: 'United Arab Emirates', value: 'AE' },
        { name: 'United Kingdom', value: 'GB' }, { name: 'United States', value: 'US' }, { name: 'Uruguay', value: 'UY' },
        { name: 'Uzbekistan', value: 'UZ' }, { name: 'Vanuatu', value: 'VU' }, { name: 'Vatican City Holy See', value: 'VA' },
        { name: 'Venezuela', value: 'VE' }, { name: 'Vietnam', value: 'VN' }, { name: 'Virgin Islands, British', value: 'VG' },
        { name: 'Virgin Islands, U.S', value: 'VI' }, { name: 'Wallis and Futuna', value: 'WF' }, { name: 'Western Sahara', value: 'EH' },
        { name: 'Yemen', value: 'YE' }, { name: 'Zambia', value: 'ZM' }, { name: 'Zimbabwe', value: 'ZW' }
    ]; //used gen ai, it's at the personal info and told it I want it the same as how i have the countries in the register page

    // Initial user data fetch
    const fetchUserData = new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', '/api/user/me', true);
        xhr.withCredentials = true;
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    user = JSON.parse(xhr.responseText);
                    console.log('User data received:', user); // Log the received user data
                    populateUserInfo(user);
                    resolve(user);
                } catch (e) {
                    console.error('Error parsing user data:', e);
                    alert('An error occurred while displaying your information. Please check the console for details.');
                    reject(e);
                }
            } else {
                console.error('Failed to fetch user information:', xhr.status, xhr.statusText);
                window.location.href = '../index.html'; // Redirect on auth failure or other error
                reject(new Error('Failed to fetch user information'));
            }
        };
        xhr.onerror = function() {
            console.error('Failed to fetch user information (network error):');
            alert('A network error occurred. Redirecting to home page.');
            window.location.href = '../index.html';
            reject(new Error('Network error'));
        };
        xhr.send();
    });

    function populateUserInfo(user) {
        document.getElementById('username').textContent = user.username;
        document.getElementById('email').textContent = user.email;
        document.getElementById('firstname').textContent = user.firstname;
        document.getElementById('lastname').textContent = user.lastname;
        document.getElementById('birthdate').textContent = new Date(user.birthdate).toLocaleDateString();
        document.getElementById('gender').textContent = user.gender;
        document.getElementById('address').textContent = user.address;
        const countryName = countries.find(c => c.value === user.country)?.name || user.country;
        document.getElementById('country').textContent = countryName;
        document.getElementById('city').textContent = user.city;
        document.getElementById('telephone').textContent = user.telephone;
    }


    // --- Event Listeners for Editing User Info ---
    document.querySelectorAll('.edit-btn').forEach(originalEditButton => {
        originalEditButton.addEventListener('click', () => {
            const field = originalEditButton.dataset.field;
            const infoItem = originalEditButton.closest('.info-item');
            const p = infoItem.querySelector('p');
            let originalValue = p.textContent;
            if (field === 'country') {
                originalValue = user.country;
            }

            let input;
            if (field === 'gender') {
                input = document.createElement('div');
                input.classList.add('gender-radio-group');
                const genders = ['male', 'female', 'other'];
                genders.forEach(genderValue => {
                    const radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = 'gender';
                    radio.value = genderValue;
                    radio.id = `gender-${genderValue}`;
                    if (user.gender.toLowerCase() === genderValue) {
                        radio.checked = true;
                    }
                    const label = document.createElement('label');
                    label.htmlFor = `gender-${genderValue}`;
                    label.textContent = genderValue.charAt(0).toUpperCase() + genderValue.slice(1);
                    input.appendChild(radio);
                    input.appendChild(label);
                });
            } else if (field === 'country') {
                input = document.createElement('select');
                input.classList.add('form-select');
                countries.forEach(countryData => {
                    const option = document.createElement('option');
                    option.value = countryData.value;
                    option.textContent = countryData.name;
                    if (originalValue === countryData.value) {
                        option.selected = true;
                    }
                    input.appendChild(option);
                });
            } else if (field === 'birthdate') {
                input = document.createElement('input');
                input.type = 'date';
                input.value = new Date(user.birthdate).toISOString().split('T')[0];
            } else {
                input = document.createElement('input');
                input.type = 'text';
                input.value = originalValue;
            }

            p.style.display = 'none';
            infoItem.querySelector('div').appendChild(input);

            const saveBtn = document.createElement('button');
            saveBtn.textContent = 'Save';
            saveBtn.classList.add('save-btn', 'btn');

            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.classList.add('cancel-btn', 'btn');

            originalEditButton.style.display = 'none';

            const buttonContainer = originalEditButton.parentNode;
            buttonContainer.appendChild(saveBtn);
            buttonContainer.appendChild(cancelBtn);

            cancelBtn.addEventListener('click', () => {
                p.style.display = 'block';
                input.remove();
                saveBtn.remove();
                cancelBtn.remove();
                originalEditButton.style.display = 'inline-block';
            });

            saveBtn.addEventListener('click', () => {
                let newValue;
                if (field === 'gender') {
                    newValue = input.querySelector('input[name="gender"]:checked').value;
                } else {
                    newValue = input.value;
                }

                const updateXhr = new XMLHttpRequest();
                updateXhr.open('PUT', '/api/user/me', true);
                updateXhr.setRequestHeader('Content-Type', 'application/json');
                updateXhr.withCredentials = true;

                updateXhr.onload = function() {
                    if (updateXhr.status >= 200 && updateXhr.status < 300) {
                        const updatedUser = JSON.parse(updateXhr.responseText);
                        user = updatedUser;

                        if (field === 'birthdate') {
                            p.textContent = new Date(newValue).toLocaleDateString();
                        } else if (field === 'country') {
                            p.textContent = countries.find(c => c.value === newValue)?.name || newValue;
                        } else {
                            p.textContent = newValue;
                        }

                        p.style.display = 'block';
                        input.remove();
                        saveBtn.remove();
                        cancelBtn.remove();
                        originalEditButton.style.display = 'inline-block';

                    } else {
                        const errorData = JSON.parse(updateXhr.responseText);
                        alert(`Failed to save changes: ${errorData.message}`);
                    }
                }
                updateXhr.onerror = function() {
                    console.error('Failed to save user information:', error);
                    alert('An error occurred.');
                }
                updateXhr.send(JSON.stringify({ [field]: newValue }));
            });
        });
    });

    // --- Logout Functionality ---
    const logoutButtonElement = document.getElementById('logout-btn');
    if (logoutButtonElement) {
        logoutButtonElement.addEventListener('click', async () => {
            try {
                const response = await fetch('/api/logout', { method: 'POST' });
                if (response.ok) {
                    window.location.href = '../index.html'; // Redirect to home page after logout
                } else {
                    alert('Failed to logout.');
                }
            } catch (error) {
                console.error('Logout error:', error);
                alert('An error occurred during logout.');
            }
        });
    }
});
