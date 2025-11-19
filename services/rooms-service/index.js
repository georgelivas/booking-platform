const app = require('./app');

const PORT = 3002;

app.listen(PORT, () => {
  console.log(`Rooms service running on port ${PORT}`);
});
