const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');

MONGO_URL = 'mongodb://127.0.0.1:27017/homescape';

main()
.then(() =>{
    console.log('connected to db');
})
.catch((err) =>{
     console.log(err);
});

async function main() {
  await mongoose.connect(MONGO_URL);

}

const initDB = async() =>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj, owner: '6a4e482338a9d39479a8260c',}));
    await Listing.insertMany(initData.data);
    console.log('data was initialized');
};

initDB();