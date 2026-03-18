const mongoose = require('mongoose');

const systemSettingsSchema = mongoose.Schema(
    {
        isCodActive: {
            type: Boolean,
            default: false,
        },
        codMaxAmount: {
            type: Number,
            default: 5000,
        },
        requireAuthForCod: {
            type: Boolean,
            default: false,
        }
    },
    { timestamps: true }
);

const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);

module.exports = SystemSettings;
