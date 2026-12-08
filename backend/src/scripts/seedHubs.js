const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const hubs = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi NCR Hub',
    city: 'New Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru South Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    const results = [];
    for (const hub of hubs) {
      const doc = await Hub.findOneAndUpdate(
        { name: hub.name, pincode: hub.pincode },
        hub,
        { upsert: true, new: true, runValidators: true }
      );
      results.push(doc);
    }

    console.log(`Seeded ${results.length} hubs:`);
    results.forEach((hub) => {
      console.log(
        `- ${hub.name} (${hub.city}, ${hub.pincode}) | operational: ${hub.isOperational}`
      );
    });
  } catch (error) {
    console.error('Error seeding hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedHubs();
