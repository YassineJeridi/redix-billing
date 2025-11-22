const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Client = require('../models/Client');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        const projects = await Project.find();
        const clients = await Client.find();

        const totalRevenue = projects.reduce((sum, p) => sum + p.subtotal, 0);
        const totalToolsReserve = projects.reduce((sum, p) => sum + p.toolsReserve, 0);
        const totalTeamShare = projects.reduce((sum, p) => sum + p.teamShare, 0);
        const totalRedixCaisse = projects.reduce((sum, p) => sum + p.redixCaisse, 0);
        const totalFixedCharges = projects.reduce((sum, p) => sum + p.totalFixedCharges, 0);

        // Revenue by category
        const marketingRevenue = projects
            .filter(p => p.category === 'marketing')
            .reduce((sum, p) => sum + p.subtotal, 0);
        const developmentRevenue = projects
            .filter(p => p.category === 'development')
            .reduce((sum, p) => sum + p.subtotal, 0);

        // Monthly revenue (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const recentProjects = projects.filter(p =>
            new Date(p.createdAt) >= sixMonthsAgo
        );

        const monthlyRevenue = {};
        recentProjects.forEach(project => {
            const month = new Date(project.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short'
            });
            monthlyRevenue[month] = (monthlyRevenue[month] || 0) + project.subtotal;
        });

        res.json({
            totalRevenue,
            totalProjects: projects.length,
            totalClients: clients.length,
            totalToolsReserve,
            totalTeamShare,
            totalRedixCaisse,
            totalFixedCharges,
            marketingRevenue,
            developmentRevenue,
            monthlyRevenue,
            recentProjects: projects.slice(0, 5)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
