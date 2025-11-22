const express = require('express');
const router = express.Router();
const Tool = require('../models/Tool');

// Get all tools
router.get('/', async (req, res) => {
    try {
        const tools = await Tool.find().sort({ name: 1 });
        res.json(tools);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create tool
router.post('/', async (req, res) => {
    const tool = new Tool(req.body);
    try {
        const newTool = await tool.save();
        res.status(201).json(newTool);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update tool
router.put('/:id', async (req, res) => {
    try {
        const tool = await Tool.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(tool);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete tool
router.delete('/:id', async (req, res) => {
    try {
        await Tool.findByIdAndDelete(req.params.id);
        res.json({ message: 'Tool deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
