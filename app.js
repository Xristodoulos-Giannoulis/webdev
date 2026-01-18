const express = require('express');
const path = require('path');
const { initDatabase, dropDatabase } = require('./database');
const {insertUser, insertBand, insertReview, insertMessage, insertPublicEvent, insertPrivateEvent } = require('./databaseInsert');
const {users, bands,public_events,private_events, reviews, messages} = require('./resources');
const { getAllUsers, getUserByCredentials, updateUser, deleteUser, getUserById }=require('./databaseQueriesUsers');
const { getAllBands, getBandByCredentials, updateBand, deleteBand, getBandByName}=require('./databaseQueriesBands');
const { getReviews, getReviewById, changeReviewStatus, deleteReviewById } = require('./databaseQueriesReviews');
const { checkUsernameExists, checkEmailExists } = require('./db_checks');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;

app.use(express.json()); // to parse JSON bodies
app.use(cookieParser());

// Session middleware configuration similar to the code given to us from exampple
app.use(session({ //so here the session management is set up for each user
    secret: 'hy359', 
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } 
}));

app.use(express.static('public'));

// Listening for incoming POST requests (for uniqueness, for login), when they come in, 
// we check the uniqueness of username/email
app.post('/api/check-uniqueness', async (req, res) => {
  const { field, value } = req.body;

  if (!field || !value) {
    return res.status(400).json({ message: 'Field and value are required.' });
  }

  try {
    let exists = false;
    if (field === 'username') {
      exists = await checkUsernameExists(value);
    } else if (field === 'email') {
      exists = await checkEmailExists(value);
    } else {
      return res.status(400).json({ message: 'Invalid field for uniqueness check.' });
    }
    res.json({ exists }); 
  } catch (error) {
    res.status(500).json({ message: 'Database error', error: error.message });
  }
});

// Listening for post of registration of user
app.post('/api/register/user', async (req, res) => {
  const userData = req.body;

  try {
    // Server-side validation
    if (await checkUsernameExists(userData.username)) {
      return res.status(409).json({ message: 'Username already exists.' });
    }
    if (await checkEmailExists(userData.email)) { //user can either insert username or email
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const result = await insertUser(userData);
    res.status(201).json({
      message: 'Η εγγραφή σας πραγματοποιήθηκε επιτυχώς',
      user: userData
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to register user.', error: error.message });
  }
});

// same but for band
app.post('/api/register/band', async (req, res) => {
  const bandData = req.body;

  try {
    if (await checkUsernameExists(bandData.username)) {
      return res.status(409).json({ message: 'Username already exists.' });
    }
    if (await checkEmailExists(bandData.email)) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const result = await insertBand(bandData);
    res.status(201).json({
      message: 'Η εγγραφή σας πραγματοποιήθηκε επιτυχώς',
      band: bandData
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to register band.', error: error.message });
  }
});

// Incoming POST request for LOGIN 
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    try {
        // getUserByCredentials returns an array of users
        const users = await getUserByCredentials(username, password);

        if (users.length > 0) {
            const user = users[0]; // Get the first user from the array
            // Create session
            req.session.user = {
                id: user.user_id,
                username: user.username
            };
            res.status(200).json({ message: 'Login successful!', user: req.session.user });
        } else {
            res.status(401).json({ message: 'Invalid username or password.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error during login.', error: error.message });
    }
});

// LOGOUT
app.post('/api/logout', (req, res) => {
    if (req.session.user) { //if logged in
        req.session.destroy(err => { 
            if (err) {
                return res.status(500).json({ message: 'Error while logging out' });
            }
            res.clearCookie('connect.sid'); // Clears the session cookie
            return res.status(200).json({ message: 'Logged out sucessfully' });
        });
    } else {
        return res.status(401).json({ message: 'Error you are not logged in' });
    }
});

// SESSION CHECK
app.get('/api/session-check', (req, res) => {
    if (req.session.user) {
        res.status(200).json({ user: req.session.user });
    } else {
        res.status(401).json({ user: null }); // Not logged in
    }
});

// GET USER INFO (for profile page)
app.get('/api/user/me', async (req, res) => {
    if (!req.session.user) { //if not logged in
        return res.status(401).json({ message: 'not logged in' });
    }

    try {
        const user = await getUserById(req.session.user.id);
        if (user) {
            // to not send the password back
            delete user.password; 
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: 'User not found.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// UPDATE USER INFO
app.put('/api/user/me', async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'not logged in.' });
    }

    try {
        const userId = req.session.user.id;
        const updatedData = req.body;

        if (!updatedData || Object.keys(updatedData).length === 0) { //if no data given? length of data = 0?
            return res.status(400).json({ message: 'No update data provided.' });
        }
        // Prevent username and email from being updated
        delete updatedData.username;
        delete updatedData.email;

        await updateUser(userId, updatedData);

        const updatedUser = await getUserById(userId);
        delete updatedUser.password; // Ensure password is not sent

        res.status(200).json(updatedUser);

    } catch (error) {
        res.status(500).json({ message: 'Server error while updating user.', error: error.message });
    }
});

//api endpoints for review:

//Create a review
app.post('/review/', async (req, res) => {
    try {
        const { band_name, sender, review, rating } = req.body;

        if (!band_name || !sender || !review || !rating) { //a field wasn't filled
            return res.status(406).json({ message: 'A field was not filled in!' });
        }

        const band = await getBandByName(band_name);
        if (!band) {
            return res.status(406).json({ message: `Band '${band_name}' does not exist.` });
        }

        const ratingInt = parseInt(rating, 10);
        if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) { //isNAN because rating is a string
            return res.status(406).json({ message: 'Rating must be an integer between 1 and 5.' });
        }

        const newReview = {
            band_name,
            sender,
            review,
            rating: ratingInt,
            status: 'pending',
            date_time: new Date()
        };

        const newReviewId = await insertReview(newReview);

        console.log('rest api post request was successfully created');
        res.status(201).json({ 
            message: 'Review submitted successfully',
            review: {
                review_id: newReviewId,
                ...newReview
            } 
        });

    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ message: 'error while creating review', error: error.message });
    }
});

// fetch reviews
app.get('/reviews/:band_name', async (req, res) => {
    try {
        const { band_name } = req.params;
        const { ratingFrom, ratingTo } = req.query;

        if (ratingFrom && ratingTo) { //this if means that both ratingFrom and ratingTo are given
            const from = parseInt(ratingFrom, 10);
            const to = parseInt(ratingTo, 10);
            if (isNaN(from) || isNaN(to) || from < 1 || to > 5 || from > to) { //invalid range given
                return res.status(406).json({ message: 'Invalid rating range. `ratingFrom` and `ratingTo` must be numbers from 1-5, and `ratingFrom` must be less than or equal to `ratingTo`.' });
            }
        }

        const reviews = await getReviews(band_name, ratingFrom, ratingTo);
        res.status(200).json(reviews);

    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: ' error while fetching reviews.', error: error.message });
    }
});

// Updating the status of a review
app.put('/reviewStatus/:review_id/:status', async (req, res) => {
    try {
        const { review_id, status } = req.params;

        if (status !== 'published' && status !== 'rejected') { //invalid status, precautionary check
            return res.status(406).json({ message: "Status must be either 'published' or 'rejected'." });
        }

        const review = await getReviewById(review_id);
        if (!review) { 
            return res.status(403).json({ message: `Review with ID ${review_id} not found.` });
        }
        await changeReviewStatus(review_id, status); //wait till the function actually changes the review status
        
        res.status(200).json({ message: `Review ${review_id} has been ${status}.` });

    } catch (error) {
        console.error(`Error updating status for review ${req.params.review_id}:`, error);
        res.status(500).json({ message: ' error while updating review status.', error: error.message });
    }
});

// to delete a review
app.delete('/reviewDeletion/:review_id', async (req, res) => {
    try {
        const { review_id } = req.params;

        const review = await getReviewById(review_id);
        if (!review) {
            return res.status(403).json({ message: `Review with ID ${review_id} not found.` }); //403 = forbidden
        } //no such review

        await deleteReviewById(review_id);
        
        res.status(200).json({ message: `Review ${review_id} has been deleted successfully.` });

    } catch (error) {
        console.error(`Error deleting review ${req.params.review_id}:`, error);
        res.status(500).json({ message: 'Server error while deleting review.', error: error.message });
    }
});


// root should be the index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});


//initialising database when there's an incoming GET request to /initdb
app.get('/initdb', async (req, res) => {
  try {
    const result = await initDatabase();
    res.send(result);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

//same as initdb but for inserting records
app.get('/insertRecords', async (req, res) => {
  try {
    for(const user of users)
      var result = await insertUser(user);
    for(const band of bands)
      var result = await insertBand(band);
    for(const pev of public_events)
      var result = await insertPublicEvent(pev);    
    for(const rev of reviews)
      var result = await insertReview(rev);    
    for(const priv of private_events)
      var result = await insertPrivateEvent(priv);    
    for(const msg of messages)
      var result = await insertMessage(msg);
    res.send(result);
  } catch (error) {
    console.log(error.message)
    res.status(500).send(error.message);
  }
});

// same but to drop the database
app.get('/dropdb', async (req, res) => {
  try {
    const message = await dropDatabase();
    res.send(message);
  } catch (error) {
    res.status(500).send(error.message);
  }
});


app.get('/users', async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).send(error.message);
  }
});


app.get('/users/details', async (req, res) => {
  const { username, password } = req.query;
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing username or password' });
  }

  try {
    const users = await getUserByCredentials(username, password);

    if (users.length > 0) {
      const user = users[0];
      // Create session
      req.session.user = {
          id: user.user_id,
          username: user.username
      };
      res.json(user);
    } else {
      res.status(401).json({ error: 'Invalid username or password' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});