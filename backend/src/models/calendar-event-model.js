import mongoose from 'mongoose';

const calendarEventSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    date: { type: Date, required: true, index: true },
    eventName: { type: String, required: true, trim: true },
    impactFactor: { type: Number, required: true, min: 0.5, max: 3 }
  },
  { timestamps: true }
);

export const CalendarEvent = mongoose.model('CalendarEvent', calendarEventSchema, 'calendar_events');
