const mongoose = require('mongoose');

function connectDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error('Set MONGO_URI before starting ChatApp.');
    }
    return mongoose.connect(uri, {
        useUnifiedTopology: true,
        useNewUrlParser: true,
    });
}

module.exports = connectDB;
