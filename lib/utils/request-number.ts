import mongoose from 'mongoose';
import { AppError } from './errors';

const CounterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  sequence: { type: Number, default: 0 },
});

const Counter =
  mongoose.models.Counter || mongoose.model('Counter', CounterSchema);

export async function generateRequestNumber(): Promise<string> {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const counter = await Counter.findByIdAndUpdate(
      'request_number',
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, session }
    );

    if (!counter) {
      throw new AppError('فشل في توليد رقم الطلب', 500);
    }

    const year = new Date().getFullYear();
    const number = `REQ-${year}-${String(counter.sequence).padStart(6, '0')}`;

    await session.commitTransaction();
    return number;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function generatePurchaseRequestNumber(): Promise<string> {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const counter = await Counter.findByIdAndUpdate(
      'purchase_request_number',
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, session }
    );

    if (!counter) {
      throw new AppError('فشل في توليد رقم طلب الشراء', 500);
    }

    const year = new Date().getFullYear();
    const number = `PR-${year}-${String(counter.sequence).padStart(6, '0')}`;

    await session.commitTransaction();
    return number;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}