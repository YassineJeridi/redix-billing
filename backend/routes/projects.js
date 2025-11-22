const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Client = require('../models/Client');

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('client')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('client');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create project
router.post('/', async (req, res) => {
  try {
    // Calculate financials
    const subtotal = req.body.services.reduce((sum, service) => sum + service.total, 0);
    const totalFixedCharges = Object.values(req.body.fixedCharges).reduce((sum, val) => sum + val, 0);
    const amountAfterCharges = subtotal - totalFixedCharges;
    const toolsReserve = amountAfterCharges * 0.40;
    const teamShare = amountAfterCharges * 0.50;
    const redixCaisse = amountAfterCharges * 0.10;

    const project = new Project({
      ...req.body,
      subtotal,
      totalFixedCharges,
      amountAfterCharges,
      toolsReserve,
      teamShare,
      redixCaisse,
      finalTotal: subtotal
    });

    const newProject = await project.save();

    // Update client stats
    await Client.findByIdAndUpdate(req.body.client, {
      $inc: { totalPaid: subtotal, projectCount: 1 }
    });

    const populatedProject = await Project.findById(newProject._id).populate('client');
    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update project
router.put('/:id', async (req, res) => {
  try {
    const oldProject = await Project.findById(req.params.id);
    
    // Recalculate financials
    const subtotal = req.body.services.reduce((sum, service) => sum + service.total, 0);
    const totalFixedCharges = Object.values(req.body.fixedCharges).reduce((sum, val) => sum + val, 0);
    const amountAfterCharges = subtotal - totalFixedCharges;
    const toolsReserve = amountAfterCharges * 0.40;
    const teamShare = amountAfterCharges * 0.50;
    const redixCaisse = amountAfterCharges * 0.10;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        subtotal,
        totalFixedCharges,
        amountAfterCharges,
        toolsReserve,
        teamShare,
        redixCaisse,
        finalTotal: subtotal
      },
      { new: true }
    ).populate('client');

    // Update client stats
    const difference = subtotal - oldProject.subtotal;
    await Client.findByIdAndUpdate(req.body.client, {
      $inc: { totalPaid: difference }
    });

    res.json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete project
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    await Client.findByIdAndUpdate(project.client, {
      $inc: { totalPaid: -project.subtotal, projectCount: -1 }
    });
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
