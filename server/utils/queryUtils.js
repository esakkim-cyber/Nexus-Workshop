const mongoose = require('mongoose');

/** Escapes user input before it is embedded in a RegExp (ReDoS/injection safe). */
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

module.exports = { escapeRegex, isValidObjectId };
