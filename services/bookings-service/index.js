const app = require('./app');

const PORT = 3003;

app.listen(PORT, () => {
  console.log(`Bookings service running on port ${PORT}`);
});
