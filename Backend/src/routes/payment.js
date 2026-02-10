// src/routes/payment.js
const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');

const router = express.Router();

const APP_ID = process.env.CASHFREE_APP_ID;
const SECRET = process.env.CASHFREE_SECRET;
const MODE = process.env.CASHFREE_MODE || 'sandbox';

// endpoint: create order (frontend calls this to get order token / order id)
router.post('/create-order', auth, async (req, res) => {
  try {
    const { orderId, amount, currency = 'INR', bookingId } = req.body;
    if (!orderId || !amount) return res.status(400).json({ message: 'Missing orderId or amount' });

    // In Cashfree's newer APIs you need to call token generation and pass details to client SDK.
    // For a simplified flow, send back the information needed by frontend to call Cashfree SDK.
    // For production follow Cashfree docs: https://docs.cashfree.com

    // save association to booking if provided
    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, { paymentOrderId: orderId });
    }

    // Return a minimal payload for the frontend. The frontend can use this to refresh and call cashfree SDK.
    res.json({ orderId, amount, currency, appId: APP_ID, mode: MODE });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// endpoint: verify payment (frontend calls after successful client SDK flow)
router.post('/verify', auth, async (req, res) => {
  try {
    const { orderId, referenceId, bookingId, status } = req.body;
    // status: 'OK' or similar according to frontend
    // Here we simply record paymentStatus; in production, call Cashfree server APIs to confirm.
    if (!orderId) return res.status(400).json({ message: 'Missing orderId' });

    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (booking) {
        booking.paymentStatus = status === 'SUCCESS' || status === 'OK' ? 'paid' : 'failed';
        await booking.save();
      }
    }

    res.json({ message: 'Payment recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
