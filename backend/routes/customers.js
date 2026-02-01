const express = require('express');
const router = express.Router();
const pool = require('../database/connection');

// POST /api/customers - Create a new customer
router.post('/', async (req, res) => {
    try {
        const { name, phone } = req.body;

        if (!name || !phone) {
            return res.status(400).json({ error: 'Name and phone are required' });
        }

        const [result] = await pool.execute(
            'INSERT INTO customers (name, phone) VALUES (?, ?)',
            [name, phone]
        );

        res.status(201).json({
            message: 'Customer created successfully',
            customer_id: result.insertId
        });
    } catch (error) {
        console.error('Error creating customer:', error);
        res.status(500).json({ error: 'Failed to create customer' });
    }
});

// GET /api/customers - Get all customers
router.get('/', async (req, res) => {
    try {
        const [customers] = await pool.execute(
            'SELECT * FROM customers ORDER BY created_at DESC'
        );
        res.json(customers);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

module.exports = router;

