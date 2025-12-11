const mongoose = require('mongoose');

const ResidentSchema = new mongoose.Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    roomNumber: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    medicalConditions: [{ type: String, trim: true }],
    allergies: [{ type: String, trim: true }],
    careNotes: { type: String, trim: true },
    emergencyContact: {
        name: String,
        relationship: String,
        phone: String,
        email: String
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update updatedAt before save
ResidentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
   
});

module.exports = mongoose.model('Resident', ResidentSchema);
