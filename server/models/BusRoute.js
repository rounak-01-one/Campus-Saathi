const mongoose = require('mongoose');

const busRouteSchema = new mongoose.Schema({
  routeName: { type: String, required: true, trim: true },
  routeNumber: { type: String, required: true, unique: true },
  startTime: { type: String, required: true },
  returnTime: { type: String, required: true },
  driverName: { type: String, default: '' },
  vehicleNumber: { type: String, default: '' },
  stops: [
    {
      stopName: { type: String, required: true },
      time: { type: String, required: true },
      order: { type: Number, required: true },
    },
  ],
});

module.exports = mongoose.model('BusRoute', busRouteSchema);
