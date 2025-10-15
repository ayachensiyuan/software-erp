import { Schema } from 'mongoose';

export const ProjectSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['planning', 'in_progress', 'completed', 'on_hold'],
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  managerId: {
    type: Number,
    required: true,
  },
  clientId: {
    type: Number,
    required: true,
  },
  budget: {
    type: Number,
    required: true,
  },
  tasks: [
    {
      id: { type: Number, required: true },
      name: { type: String, required: true },
      description: { type: String },
      status: { type: String, required: true },
      assignee: { type: Number },
      startDate: { type: Date },
      dueDate: { type: Date },
    },
  ],
  teamMembers: [{ type: Number }],
  documents: [
    {
      id: { type: String, required: true },
      name: { type: String, required: true },
      url: { type: String, required: true },
      type: { type: String },
      size: { type: Number },
      uploadedBy: { type: Number },
      uploadedAt: { type: Date },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});