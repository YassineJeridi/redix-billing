const mongoose = require('mongoose');

const ServiceItemSchema = new mongoose.Schema({
    serviceName: String,
    description: String,
    unitPrice: Number,
    quantity: Number,
    total: Number,
    teamMembers: [String],
    toolsUsed: [String]
});

const ProjectSchema = new mongoose.Schema({
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    projectName: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['marketing', 'development'],
        required: true
    },
    services: [ServiceItemSchema],
    subtotal: {
        type: Number,
        required: true
    },
    fixedCharges: {
        transport: { type: Number, default: 0 },
        electricity: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    totalFixedCharges: {
        type: Number,
        default: 0
    },
    amountAfterCharges: {
        type: Number,
        required: true
    },
    toolsReserve: {
        type: Number,
        required: true
    },
    teamShare: {
        type: Number,
        required: true
    },
    redixCaisse: {
        type: Number,
        required: true
    },
    finalTotal: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'partial'],
        default: 'pending'
    },
    paymentDate: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Project', ProjectSchema);
