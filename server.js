const express = require('express');
const cors = require('cors');
const path = require('path');
const route = require('./App/Routes/route');
const ApiController = require('./App/Controllers/ApiController');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(express.static(path.join(__dirname, 'public')));
app.use('/page', express.static(path.join(__dirname, 'public', 'page')));
app.use(route)

setInterval(() => {
    ApiController.post()
}, 5000);
// 300000

const server = app.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} da ishga tushdi`);
});

module.exports = server;