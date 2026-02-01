const express = require('express');
const router = express.Router();
const pool = require('../database/connection');

// POST /api/services - Create a new service job
router.post('/', async (req, res) => {
    try {
        const { vehicle_id, service_type, cost } = req.body;

        if (!vehicle_id || !service_type || !cost) {
            return res.status(400).json({ error: 'Vehicle ID, service type, and cost are required' });
        }

        const [result] = await pool.execute(
            'INSERT INTO services (vehicle_id, service_type, service_date, cost, status) VALUES (?, ?, CURDATE(), ?, "Pending")',
            [vehicle_id, service_type, cost]
        );

        res.status(201).json({
            message: 'Service job created successfully',
            service_id: result.insertId
        });
    } catch (error) {
        console.error('Error creating service:', error);
        res.status(500).json({ error: 'Failed to create service job' });
    }
});

// GET /api/services - Get all services with vehicle details
router.get('/', async (req, res) => {
    try {
        const [services] = await pool.execute(
            `SELECT 
                s.service_id,
                s.vehicle_id,
                v.vehicle_number,
                s.service_type,
                s.service_date,
                s.status,
                s.cost
            FROM services s
            JOIN vehicles v ON s.vehicle_id = v.vehicle_id
            ORDER BY s.service_date DESC, s.service_id DESC`
        );
        res.json(services);
    } catch (error) {
        console.error('Error fetching services:', error);
        res.status(500).json({ error: 'Failed to fetch services' });
    }
});

// PUT /api/services/:id/status - Update service status
router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['Pending', 'In Progress', 'Completed'].includes(status)) {
            return res.status(400).json({ error: 'Valid status is required (Pending, In Progress, Completed)' });
        }

        const [result] = await pool.execute(
            'UPDATE services SET status = ? WHERE service_id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json({ message: 'Service status updated successfully' });
    } catch (error) {
        console.error('Error updating service status:', error);
        res.status(500).json({ error: 'Failed to update service status' });
    }
});

// GET /api/services/:id - Get single service details
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [services] = await pool.execute(
            `SELECT 
                s.service_id,
                s.vehicle_id,
                v.vehicle_number,
                v.model,
                c.name AS customer_name,
                c.phone AS customer_phone,
                s.service_type,
                s.service_date,
                s.status,
                s.cost
            FROM services s
            JOIN vehicles v ON s.vehicle_id = v.vehicle_id
            JOIN customers c ON v.customer_id = c.customer_id
            WHERE s.service_id = ?`,
            [id]
        );

        if (services.length === 0) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json(services[0]);
    } catch (error) {
        console.error('Error fetching service:', error);
        res.status(500).json({ error: 'Failed to fetch service' });
    }
});

module.exports = router;

