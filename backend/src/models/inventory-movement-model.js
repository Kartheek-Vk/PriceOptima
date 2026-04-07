import mongoose from 'mongoose';

const inventoryMovementSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    type: { type: String, enum: ['IN', 'OUT'], required: true },
    quantity: { type: Number, required: true, min: 0 },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
);

export const InventoryMovement = mongoose.model('InventoryMovement', inventoryMovementSchema, 'inventory_movements');
