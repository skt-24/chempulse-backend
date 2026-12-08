const Joi = require('joi');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

async function grantAdmin() {
  const { error, value: email } = Joi.string().trim().lowercase().email().required()
    .validate(process.argv[2]);
  if (error || process.argv.length !== 3) {
    throw new Error('Usage: npm run admin:grant -- email@example.com');
  }

  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { $addToSet: { roles: 'admin' } });
  if (!user) {
    throw new Error('No ChemsIQ account exists for this email. Register in ChemsIQ first, then run this command again.');
  }
  console.log('Administrator access confirmed for ' + user.email);
}

grantAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
