const asyncHandler = require('express-async-handler');
const SystemSettings = require('../models/SystemSettings');

// @desc    Get system settings (Public)
// @route   GET /api/settings
// @access  Public
const getSettings = asyncHandler(async (req, res) => {
    let settings = await SystemSettings.findOne();
    if (!settings) {
        settings = await SystemSettings.create({});
    }
    res.json(settings);
});

// @desc    Update system settings (Admin only)
// @route   PUT /api/settings
// @access  Private/Admin
const updateSettings = asyncHandler(async (req, res) => {
    let settings = await SystemSettings.findOne();
    if (!settings) {
        settings = new SystemSettings();
    }
    
    if (req.body.isCodActive !== undefined) {
        settings.isCodActive = req.body.isCodActive;
    }
    if (req.body.codMaxAmount !== undefined) {
        settings.codMaxAmount = req.body.codMaxAmount;
    }
    if (req.body.requireAuthForCod !== undefined) {
        settings.requireAuthForCod = req.body.requireAuthForCod;
    }
    
    await settings.save();
    res.json(settings);
});

module.exports = { getSettings, updateSettings };
