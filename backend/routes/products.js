const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET - Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const products = await prisma.product.findMany({ 
      include: { seller: true } 
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Crear nuevo producto
router.post('/', async (req, res) => {
  try {
    const { name, price, sellerId } = req.body;
    const product = await prisma.product.create({ 
      data: { 
        name, 
        price: parseFloat(price), 
        sellerId: parseInt(sellerId) 
      },
      include: { seller: true }
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Actualizar producto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, sellerId } = req.body;
    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: { 
        name, 
        price: parseFloat(price), 
        sellerId: parseInt(sellerId) 
      },
      include: { seller: true }
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Eliminar producto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar si el producto está en ventas
    const saleItems = await prisma.saleItem.findMany({
      where: { productId: parseInt(id) }
    });
    
    if (saleItems.length > 0) {
      return res.status(400).json({ 
        error: 'No se puede eliminar el producto porque está en ventas registradas' 
      });
    }
    
    const product = await prisma.product.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;