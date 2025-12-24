import mongoose from 'mongoose';

const voterSchema = new mongoose.Schema({
  epic_no: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['VALID', 'INVALID', 'PENDING'],
    default: 'VALID'
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  name_in_regional_lang: {
    type: String,
    trim: true
  },
  age: {
    type: String,
    required: true
  },
  relation_type: String,
  relation_name: String,
  relation_name_in_regional_lang: String,
  father_name: String,
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  state: String,
  district: String,
  city: String,
  pincode: String,
  country: String,
  address_line: String,
  assembly_constituency_number: String,
  assembly_constituency: String,
  parliamentary_constituency_number: String,
  parliamentary_constituency: String,
  part_number: String,
  part_name: String,
  serial_number: String,
  polling_station: String,
  address: String,
  photo: String,
  responseType: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// Indexes for better query performance
voterSchema.index({ name: 1 });
voterSchema.index({ gender: 1 });
voterSchema.index({ age: 1 });
voterSchema.index({ status: 1 });

export default mongoose.model('Voter', voterSchema);
