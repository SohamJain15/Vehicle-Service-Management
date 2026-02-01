const express = require('express');
const router = express.Router();
const pool = require('../database/connection');

// GET /api/dashboard/stats - Get dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        const [vehiclesResult] = await pool.execute('SELECT COUNT(*) AS total FROM vehicles');
        const [servicesResult] = await pool.execute('SELECT COUNT(*) AS total FROM services');
        const [pendingResult] = await pool.execute("SELECT COUNT(*) AS total FROM services WHERE status='Pending'");
        const [revenueResult] = await pool.execute('SELECT COALESCE(SUM(total_amount), 0) AS total FROM bills');

        res.json({
            totalVehicles: Number(vehiclesResult[0]?.total) || 0,
            totalServices: Number(servicesResult[0]?.total) || 0,
            pendingServices: Number(pendingResult[0]?.total) || 0,
            totalRevenue: parseFloat(revenueResult[0]?.total || 0)
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            error: 'Failed to fetch dashboard statistics',
            details: error.message
        });
    }
});

// GET /api/dashboard/charts - Get all chart data
router.get('/charts', async (req, res) => {
    try {
        // Chart 1: Services by Status
        const [statusData] = await pool.execute(
            `SELECT status, COUNT(*) AS count
            FROM services
            GROUP BY status`
        );

// Chart 2: Revenue Trends (Stock Chart Ranges)
        // Default to '1w' if no range is provided
        const timeRange = req.query.range || '1w'; 
        let revenueQuery;

        switch (timeRange) {
            case '1w':
                // Last 7 Days (Daily Data)
                revenueQuery = `
                    SELECT 
                        MAX(DATE_FORMAT(bill_date, '%d %b')) as label,
                        MAX(DATE(bill_date)) as raw_date,
                        SUM(total_amount) AS revenue
                    FROM bills
                    WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
                    GROUP BY DATE(bill_date)
                    ORDER BY DATE(bill_date)`;
                break;

            case '1m':
                // Last 30 Days (Daily Data)
                revenueQuery = `
                    SELECT 
                        MAX(DATE_FORMAT(bill_date, '%d %b')) as label,
                        MAX(DATE(bill_date)) as raw_date,
                        SUM(total_amount) AS revenue
                    FROM bills
                    WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
                    GROUP BY DATE(bill_date)
                    ORDER BY DATE(bill_date)`;
                break;

            case '1y':
                // Last 1 Year (Monthly Data)
                revenueQuery = `
                    SELECT 
                        MAX(DATE_FORMAT(bill_date, '%b %Y')) as label,
                        MAX(bill_date) as raw_date,
                        SUM(total_amount) AS revenue
                    FROM bills
                    WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
                    GROUP BY YEAR(bill_date), MONTH(bill_date)
                    ORDER BY YEAR(bill_date), MONTH(bill_date)`;
                break;

            default:
                // Fallback to 1 Week if an invalid range is sent
                revenueQuery = `
                    SELECT 
                        MAX(DATE_FORMAT(bill_date, '%d %b')) as label,
                        MAX(DATE(bill_date)) as raw_date,
                        SUM(total_amount) AS revenue
                    FROM bills
                    WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
                    GROUP BY DATE(bill_date)
                    ORDER BY DATE(bill_date)`;
        }

        const [revenueData] = await pool.execute(revenueQuery);

        // Chart 3: Most Common Service Types
        const [serviceTypesData] = await pool.execute(
            `SELECT service_type, COUNT(*) AS total
            FROM services
            GROUP BY service_type
            ORDER BY total DESC
            LIMIT 10`
        );

        // Convert COUNT results to numbers
        const formattedStatusData = (statusData || []).map(item => ({
            status: item.status,
            count: Number(item.count) || 0
        }));

        const formattedRevenueData = (revenueData || []).map(item => ({
            ...item,
            revenue: parseFloat(item.revenue) || 0
        }));

        const formattedServiceTypes = (serviceTypesData || []).map(item => ({
            service_type: item.service_type,
            total: Number(item.total) || 0
        }));

        res.json({
            servicesByStatus: formattedStatusData,
            monthlyRevenue: formattedRevenueData,
            serviceTypes: formattedServiceTypes
        });
    } catch (error) {
        console.error('Error fetching chart data:', error.message);
        console.error('Full error:', error);
        res.status(500).json({ error: 'Failed to fetch chart data', details: error.message });
    }
});

module.exports = router;

