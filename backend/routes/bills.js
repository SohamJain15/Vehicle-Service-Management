const express = require('express');
const router = express.Router();
const pool = require('../database/connection');

// POST /api/bills - Generate a bill for a completed service
router.post('/', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { service_id, payment_mode } = req.body;

        if (!service_id || !payment_mode) {
            return res.status(400).json({ error: 'Service ID and payment mode are required' });
        }

        // Check if service exists and is completed
        const [services] = await connection.execute(
            'SELECT service_id, cost, status FROM services WHERE service_id = ?',
            [service_id]
        );

        if (services.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Service not found' });
        }

        if (services[0].status !== 'Completed') {
            await connection.rollback();
            return res.status(400).json({ error: 'Can only generate bill for completed services' });
        }

        // Check if bill already exists for this service
        const [existingBills] = await connection.execute(
            'SELECT bill_id FROM bills WHERE service_id = ?',
            [service_id]
        );

        if (existingBills.length > 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'Bill already exists for this service' });
        }

        // Create bill
        const total_amount = services[0].cost;
        const [result] = await connection.execute(
            'INSERT INTO bills (service_id, total_amount, payment_mode, bill_date) VALUES (?, ?, ?, CURDATE())',
            [service_id, total_amount, payment_mode]
        );

        await connection.commit();

        res.status(201).json({
            message: 'Bill generated successfully',
            bill_id: result.insertId,
            total_amount: total_amount
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error generating bill:', error);
        res.status(500).json({ error: 'Failed to generate bill' });
    } finally {
        connection.release();
    }
});

// GET /api/bills - Get all bills with service and vehicle details
router.get('/', async (req, res) => {
    try {
        const [bills] = await pool.execute(
            `SELECT 
                b.bill_id,
                b.service_id,
                b.total_amount,
                b.payment_mode,
                b.bill_date,
                s.service_type,
                s.service_date,
                v.vehicle_number,
                v.model,
                c.name AS customer_name,
                c.phone AS customer_phone
            FROM bills b
            JOIN services s ON b.service_id = s.service_id
            JOIN vehicles v ON s.vehicle_id = v.vehicle_id
            JOIN customers c ON v.customer_id = c.customer_id
            ORDER BY b.bill_date DESC, b.bill_id DESC`
        );
        res.json(bills);
    } catch (error) {
        console.error('Error fetching bills:', error);
        res.status(500).json({ error: 'Failed to fetch bills' });
    }
});

// GET /api/bills/completed-services - Get completed services without bills
router.get('/completed-services', async (req, res) => {
    try {
        const [services] = await pool.execute(
            `SELECT 
                s.service_id,
                s.vehicle_id,
                v.vehicle_number,
                s.service_type,
                s.service_date,
                s.cost,
                c.name AS customer_name
            FROM services s
            JOIN vehicles v ON s.vehicle_id = v.vehicle_id
            JOIN customers c ON v.customer_id = c.customer_id
            WHERE s.status = 'Completed'
            AND s.service_id NOT IN (SELECT service_id FROM bills)
            ORDER BY s.service_date DESC`
        );
        res.json(services);
    } catch (error) {
        console.error('Error fetching completed services:', error);
        res.status(500).json({ error: 'Failed to fetch completed services' });
    }
});

module.exports = router;

