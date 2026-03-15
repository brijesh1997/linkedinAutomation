const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  jobTitle: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  linkedinUrl: { type: String, required: true, unique: true },
  qualification: { type: String, enum: ['HOT', 'MEDIUM', 'LOW', 'PENDING'], default: 'PENDING' },
  status: { 
    type: String, 
    enum: [
      'NEW', 
      'QUALIFIED',
      'REQUEST_SENT', 
      'CONNECTED', 
      'MESSAGE_SENT', 
      'FOLLOWUP_SENT', 
      'REPLIED'
    ], 
    default: 'NEW' 
  },
  actionHistory: [{
    action: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Lead', LeadSchema);
