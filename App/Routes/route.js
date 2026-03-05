const { Router } = require('express');
const DriverController = require('../Controllers/DriverController');
const BusController = require('../Controllers/BusController');
const TranstionController = require('../Controllers/TranstionController');
const ApiController = require('../Controllers/ApiController');
const route = Router()

route.get('/', ApiController.get)
route.get('/dashboard', ApiController.dashboard)
route.post('/login', ApiController.login)
route.get('/get_sid', ApiController.get_sid)
route.get('/get-units', ApiController.get_units)
route.post('/gps', ApiController.gps)
route.get('/get_all_buses2', ApiController.get_all_buses2)
route.get('/get_all_buses', ApiController.get_all_buses)
route.post('/sendMp3', ApiController.sendMp3)

route.get('/driver', DriverController.get)
route.post('/driver', DriverController.create)
route.put('/driver/:id', DriverController.update)
route.delete('/driver/:id', DriverController.delete)

route.post('/bus/reset', BusController.reset)
route.get('/bus', BusController.get)
route.post('/bus', BusController.create)
route.put('/bus/:id', BusController.update)
route.delete('/bus/:id', BusController.delete)

route.get('/getForExport', TranstionController.getPassenger)
route.get('/getPassenger', TranstionController.getPassenger)
route.get('/transtion', TranstionController.get)
route.post('/count', TranstionController.count)
route.post('/transtion', TranstionController.create)
route.put('/transtion/:id', TranstionController.update)
route.delete('/transtion/:id', TranstionController.delete)

module.exports = route;