// Precios de demostración en céntimos. Un producto equivale a una unidad de venta.
(() => {
  'use strict';
  const products = [
    { id: 'croissant', section: 'bolleria', name: 'Croissant de mantequilla', price: 240,
      description: 'Hojaldre de mantequilla, dorado y crujiente.', allergens: ['trigo', 'leche', 'huevo'] },
    { id: 'rollo', section: 'bolleria', name: 'Rollo de canela', price: 300,
      description: 'Masa tierna enrollada con canela y azúcar moreno.', allergens: ['trigo', 'leche', 'huevo'] },
    { id: 'napolitana', section: 'bolleria', name: 'Napolitana de chocolate', price: 290,
      description: 'Dos barras de chocolate negro entre capas de hojaldre.', allergens: ['trigo', 'leche', 'huevo', 'soja'] },
    { id: 'coca', section: 'bolleria', name: 'Coca de llanda', price: 250,
      description: 'Una porción de bizcocho de limón con azúcar y canela.', allergens: ['trigo', 'leche', 'huevo'] },
    { id: 'leche', section: 'bebidas', name: 'Café con leche', price: 220,
      description: 'Un espresso con leche fresca y una capa fina de espuma.', allergens: ['leche'] },
    { id: 'solo', section: 'bebidas', name: 'Café solo', price: 160,
      description: 'Espresso de la casa, recién molido.', allergens: [] },
    { id: 'cortado', section: 'bebidas', name: 'Cortado', price: 180,
      description: 'Café solo con un poco de leche caliente.', allergens: ['leche'] },
    { id: 'zumo', section: 'bebidas', name: 'Zumo de naranja', price: 280,
      description: 'Naranjas exprimidas al momento, 250 ml.', allergens: [] },
    { id: 'tomate', section: 'pan', name: 'Tostada con tomate', price: 320,
      description: 'Una rebanada de hogaza con tomate rallado, aceite de oliva y sal.', allergens: ['trigo'] },
    { id: 'madre', section: 'pan', name: 'Hogaza de masa madre', price: 450,
      description: 'Pan de trigo de fermentación lenta, 650 g.', allergens: ['trigo'] },
    { id: 'semillas', section: 'pan', name: 'Hogaza de semillas', price: 520,
      description: 'Trigo integral, sésamo y pipas de girasol y calabaza, 650 g.', allergens: ['trigo', 'sesamo'] }
  ];

  const sections = { bolleria: 'Bollería', bebidas: 'Café y zumos', pan: 'Pan y tostadas' };
  const allergens = { trigo: 'Gluten (trigo)', leche: 'Leche', huevo: 'Huevo', soja: 'Soja', sesamo: 'Sésamo' };
  const pairs = [
    { id: 'clasico', items: ['croissant', 'leche'], title: 'Croissant y café con leche',
      double: '2 croissants de mantequilla y 2 cafés con leche', photo: 'desayuno',
      alt: 'Un croissant hojaldrado y un café con leche en la mesa de madera de Suelo.' },
    { id: 'salado', items: ['tomate', 'zumo'], title: 'Tostada con tomate y zumo',
      double: '2 tostadas con tomate y 2 zumos de naranja', photo: 'tostada',
      alt: 'Una tostada de masa madre con tomate rallado y un vaso de zumo de naranja.' },
    { id: 'canela', items: ['rollo', 'cortado'], title: 'Rollo de canela y cortado',
      double: '2 rollos de canela y 2 cortados', photo: 'canela',
      alt: 'Un rollo de canela y un cortado en un vaso pequeño de cristal.' }
  ];

  const product = id => products.find(item => item.id === id);
  const pair = id => pairs.find(option => option.id === id) || pairs[0];
  const cost = option => option.items.reduce((sum, id) => sum + product(id).price, 0);
  const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const price = cents => euro.format(cents / 100);
  const join = new Intl.ListFormat('es', { type: 'conjunction', style: 'long' });
  function ingredients(ids) {
    const present = new Set(ids.flatMap(id => product(id).allergens));
    return join.format(Object.keys(allergens).filter(key => present.has(key)).map(key => allergens[key].toLowerCase()));
  }
  const allergyLine = ids => {
    const list = ingredients(ids);
    return list ? 'Contiene ' + list + '.' : 'Sin alérgenos declarados en la receta.';
  };
  window.Suelo = { products, sections, allergens, pairs, product, pair, cost, price, ingredients, allergyLine };
})();
