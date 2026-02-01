const express = require('express');
const router = express.Router();
const pool = require('../database/connection');

// POST /api/vehicles - Create a new vehicle (with customer if needed)
router.post('/', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { name, phone, vehicle_number, model } = req.body;

        if (!name || !phone || !vehicle_number || !model) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if customer exists by phone
        const [existingCustomers] = await connection.execute(
            'SELECT customer_id FROM customers WHERE phone = ?',
            [phone]
        );

        let customerId;
        if (existingCustomers.length > 0) {
            customerId = existingCustomers[0].customer_id;
            // Update customer name to the latest provided name
            await connection.execute(
                'UPDATE customers SET name = ? WHERE customer_id = ?',
                [name, customerId]
            );
        } else {
            // Create new customer
            const [customerResult] = await connection.execute(
                'INSERT INTO customers (name, phone) VALUES (?, ?)',
                [name, phone]
            );
            customerId = customerResult.insertId;
        }

        // Check if vehicle number already exists
        const [existingVehicles] = await connection.execute(
            'SELECT vehicle_id FROM vehicles WHERE vehicle_number = ?',
            [vehicle_number]
        );

        if (existingVehicles.length > 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'Vehicle number already exists' });
        }

        // Create vehicle
        const [vehicleResult] = await connection.execute(
            'INSERT INTO vehicles (customer_id, vehicle_number, model) VALUES (?, ?, ?)',
            [customerId, vehicle_number, model]
        );

        await connection.commit();

        res.status(201).json({
            message: 'Vehicle registered successfully',
            vehicle_id: vehicleResult.insertId,
            customer_id: customerId
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating vehicle:', error.message);
        res.status(500).json({ error: 'Failed to register vehicle', details: error.message });
    } finally {
        connection.release();
    }
});

// GET /api/vehicles - Get all vehicles with customer details
router.get('/', async (req, res) => {
    try {
        const [vehicles] = await pool.execute(
            `SELECT 
                v.vehicle_id,
                v.vehicle_number,
                v.model,
                c.customer_id,
                c.name AS customer_name,
                c.phone AS customer_phone
            FROM vehicles v
            JOIN customers c ON v.customer_id = c.customer_id
            ORDER BY v.created_at DESC`
        );
        res.json(vehicles);
    } catch (error) {
        console.error('Error fetching vehicles:', error);
        res.status(500).json({ error: 'Failed to fetch vehicles' });
    }
});

module.exports = router;

