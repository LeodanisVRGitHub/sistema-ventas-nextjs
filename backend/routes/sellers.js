const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET - Obtener todos los vendedores
router.get('/', async (req, res) => {
  try {
    const sellers = await prisma.seller.findMany({
      include: {
        products: true
      }
    });
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Crear nuevo vendedor
router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;
    const seller = await prisma.seller.create({ 
      data: { name, email } 
    });
    res.json(seller);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Actualizar vendedor
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;
    const seller = await prisma.seller.update({
      where: { id: parseInt(id) },
      data: { name, email }
    });
    res.json(seller);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Eliminar vendedor
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar si tiene productos asociados
    const products = await prisma.product.findMany({
      where: { sellerId: parseInt(id) }
    });
    
    if (products.length > 0) {
      return res.status(400).json({ 
        error: 'No se puede eliminar el vendedor porque tiene productos asociados' 
      });
    }
    
    const seller = await prisma.seller.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Vendedor eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;