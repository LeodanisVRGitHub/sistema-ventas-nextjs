const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/report', async (req, res) => {
  try {
    const { start, end } = req.query;
    const sales = await prisma.sale.findMany({
      where: {
        date: {
          gte: new Date(start),
          lte: new Date(end),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { items } = req.body;
    let total = 0;
    const saleItems = items.map(item => {
      total += item.quantity * item.price;
      return {
        productId: parseInt(item.productId),
        quantity: parseInt(item.quantity),
        price: parseFloat(item.price),
      };
    });

    const sale = await prisma.sale.create({
      data: {
        total: total,
        items: {
          create: saleItems,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;