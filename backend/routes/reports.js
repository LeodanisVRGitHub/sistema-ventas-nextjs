const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET - Reporte de actividades por fechas
router.get('/activities', async (req, res) => {
  try {
    const { start, end, type } = req.query;
    
    let whereClause = {};
    let saleWhereClause = {};

    // Si no se proporcionan fechas, usar los últimos 30 días
    if (!start && !end) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      
      whereClause = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
      
      saleWhereClause = {
        date: {
          gte: startDate,
          lte: endDate,
        },
      };
    } else if (start && !end) {
      // Si solo se proporciona fecha de inicio, usar hasta hoy
      const endDate = new Date();
      whereClause = {
        createdAt: {
          gte: new Date(start),
          lte: endDate,
        },
      };
      
      saleWhereClause = {
        date: {
          gte: new Date(start),
          lte: endDate,
        },
      };
    } else if (!start && end) {
      // Si solo se proporciona fecha de fin, usar desde 30 días antes
      const startDate = new Date(new Date(end).getTime() - 30 * 24 * 60 * 60 * 1000);
      whereClause = {
        createdAt: {
          gte: startDate,
          lte: new Date(end),
        },
      };
      
      saleWhereClause = {
        date: {
          gte: startDate,
          lte: new Date(end),
        },
      };
    } else {
      // Si se proporcionan ambas fechas
      whereClause = {
        createdAt: {
          gte: new Date(start),
          lte: new Date(end),
        },
      };
      
      saleWhereClause = {
        date: {
          gte: new Date(start),
          lte: new Date(end),
        },
      };
    }

    let activities = [];

    if (!type || type === 'sellers') {
      const sellers = await prisma.seller.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' }
      });
      activities = activities.concat(sellers.map(seller => ({
        id: seller.id,
        type: 'seller',
        action: 'created',
        name: seller.name,
        email: seller.email,
        createdAt: seller.createdAt,
        description: `Vendedor ${seller.name} creado`
      })));
    }

    if (!type || type === 'products') {
      const products = await prisma.product.findMany({
        where: whereClause,
        include: { seller: true },
        orderBy: { createdAt: 'desc' }
      });
      activities = activities.concat(products.map(product => ({
        id: product.id,
        type: 'product',
        action: 'created',
        name: product.name,
        price: product.price,
        seller: product.seller.name,
        createdAt: product.createdAt,
        description: `Producto ${product.name} creado por ${product.seller.name}`
      })));
    }

    if (!type || type === 'sales') {
      const sales = await prisma.sale.findMany({
        where: saleWhereClause,
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: { date: 'desc' }
      });
      
      activities = activities.concat(sales.map(sale => ({
        id: sale.id,
        type: 'sale',
        action: 'completed',
        total: sale.total,
        itemsCount: sale.items.length,
        createdAt: sale.date,
        description: `Venta completada por $${sale.total.toFixed(2)} (${sale.items.length} productos)`
      })));
    }

    // Ordenar por fecha
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(activities);
  } catch (error) {
    console.error('Error in activities report:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET - Estadísticas resumidas
router.get('/summary', async (req, res) => {
  try {
    const { start, end } = req.query;
    
    let whereClause = {};
    let saleWhereClause = {};

    // Si no se proporcionan fechas, usar los últimos 30 días
    if (!start && !end) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      
      whereClause = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
      
      saleWhereClause = {
        date: {
          gte: startDate,
          lte: endDate,
        },
      };
    } else if (start && !end) {
      // Si solo se proporciona fecha de inicio, usar hasta hoy
      const endDate = new Date();
      whereClause = {
        createdAt: {
          gte: new Date(start),
          lte: endDate,
        },
      };
      
      saleWhereClause = {
        date: {
          gte: new Date(start),
          lte: endDate,
        },
      };
    } else if (!start && end) {
      // Si solo se proporciona fecha de fin, usar desde 30 días antes
      const startDate = new Date(new Date(end).getTime() - 30 * 24 * 60 * 60 * 1000);
      whereClause = {
        createdAt: {
          gte: startDate,
          lte: new Date(end),
        },
      };
      
      saleWhereClause = {
        date: {
          gte: startDate,
          lte: new Date(end),
        },
      };
    } else {
      // Si se proporcionan ambas fechas
      whereClause = {
        createdAt: {
          gte: new Date(start),
          lte: new Date(end),
        },
      };
      
      saleWhereClause = {
        date: {
          gte: new Date(start),
          lte: new Date(end),
        },
      };
    }

    const sellerCount = await prisma.seller.count({ where: whereClause });
    const productCount = await prisma.product.count({ where: whereClause });
    
    const sales = await prisma.sale.findMany({
      where: saleWhereClause,
    });

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);

    res.json({
      sellers: sellerCount,
      products: productCount,
      sales: totalSales,
      revenue: parseFloat(totalRevenue.toFixed(2)),
      period: { start, end }
    });
  } catch (error) {
    console.error('Error in summary report:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET - Reporte de hoy (nueva ruta)
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const whereClause = {
      createdAt: {
        gte: startOfDay,
        lte: endOfDay,
      },
    };

    const saleWhereClause = {
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
    };

    // Obtener actividades de hoy
    const sellers = await prisma.seller.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    const products = await prisma.product.findMany({
      where: whereClause,
      include: { seller: true },
      orderBy: { createdAt: 'desc' }
    });

    const sales = await prisma.sale.findMany({
      where: saleWhereClause,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { date: 'desc' }
    });

    // Combinar todas las actividades
    let activities = [];

    activities = activities.concat(sellers.map(seller => ({
      id: seller.id,
      type: 'seller',
      action: 'created',
      name: seller.name,
      email: seller.email,
      createdAt: seller.createdAt,
      description: `Vendedor ${seller.name} creado hoy`
    })));

    activities = activities.concat(products.map(product => ({
      id: product.id,
      type: 'product',
      action: 'created',
      name: product.name,
      price: product.price,
      seller: product.seller.name,
      createdAt: product.createdAt,
      description: `Producto ${product.name} creado hoy por ${product.seller.name}`
    })));

    activities = activities.concat(sales.map(sale => ({
      id: sale.id,
      type: 'sale',
      action: 'completed',
      total: sale.total,
      itemsCount: sale.items.length,
      createdAt: sale.date,
      description: `Venta completada hoy por $${sale.total.toFixed(2)} (${sale.items.length} productos)`
    })));

    // Ordenar por fecha
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      activities,
      summary: {
        sellers: sellers.length,
        products: products.length,
        sales: sales.length,
        revenue: parseFloat(sales.reduce((sum, sale) => sum + sale.total, 0).toFixed(2))
      },
      date: new Date().toISOString().split('T')[0]
    });
  } catch (error) {
    console.error('Error in today report:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;