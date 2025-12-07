const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const BOOKINGS_FILE = 'bookings.json';

function readBookings() {
  if (!fs.existsSync(BOOKINGS_FILE)) return [];
  const data = fs.readFileSync(BOOKINGS_FILE);
  return JSON.parse(data);
}

function writeBookings(bookings) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
}

const SLOTS = [
  '6:00 AM - 7:00 AM','7:00 AM - 8:00 AM','8:00 AM - 9:00 AM','9:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM','11:00 AM - 12:00 PM','12:00 PM - 1:00 PM','1:00 PM - 2:00 PM',
  '2:00 PM - 3:00 PM','3:00 PM - 4:00 PM','4:00 PM - 5:00 PM','5:00 PM - 6:00 PM',
  '6:00 PM - 7:00 PM','7:00 PM - 8:00 PM','8:00 PM - 9:00 PM','9:00 PM - 10:00 PM',
  '10:00 PM - 11:00 PM','11:00 PM - 12:00 AM'
];

app.get('/bookings', (req, res) => {
  res.json(readBookings());
});

app.post('/book', (req, res) => {
  const { facility, date, slot, name, contact } = req.body;
  if (!facility || !date || !slot || !name || !contact) {
    return res.status(400).json({ message: 'All fields are required!' });
  }
  if (!SLOTS.includes(slot)) {
    return res.status(400).json({ message: 'Invalid slot!' });
  }
  const bookings = readBookings();
  const exists = bookings.find(b => b.facility===facility && b.date===date && b.slot===slot);
  if (exists) return res.status(400).json({ message: 'Slot already booked!' });
  const newBooking = { facility, date, slot, name, contact };
  bookings.push(newBooking);
  writeBookings(bookings);
  res.json({ message: 'Booking confirmed!', booking: newBooking });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));