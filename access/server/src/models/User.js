import mongoose from 'mongoose';
import { ROLES } from '../utils/roles.js';

// An optional nested profile keeps login credentials and directory details
// together in the original users collection, including existing accounts.
const detailsSchema = new mongoose.Schema({
  employeeId: { type: String, trim: true, maxlength: 40 },
  studentId: { type: String, trim: true, maxlength: 40 },
  phone: { type: String, trim: true, maxlength: 20 },
  department: { type: String, trim: true, maxlength: 80 },
  designation: { type: String, trim: true, maxlength: 80 },
  course: { type: String, trim: true, maxlength: 80 },
  year: { type: String, trim: true, maxlength: 30 },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: Object.values(ROLES), required: true, immutable: true },
  details: { type: detailsSchema, default: () => ({}) },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, immutable: true },
}, { timestamps: true });

userSchema.index({ role: 1, createdBy: 1, createdAt: -1 });
// There can be only one registered administrator.
userSchema.index({ role: 1 }, {
  unique: true,
  partialFilterExpression: { role: ROLES.ADMIN },
});

export const User = mongoose.model('User', userSchema);

export function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    details: user.details?.toObject ? user.details.toObject() : (user.details || {}),
  };
}
