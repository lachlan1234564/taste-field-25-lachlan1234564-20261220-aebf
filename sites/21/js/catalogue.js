// Local demonstration catalogue. All amounts are whole euros.
globalThis.Oria = Object.freeze({
  delivery: 5,
  freeFrom: 60,
  volume: 500,
  deliveryFor(subtotal) {
    return subtotal > 0 && subtotal < this.freeFrom ? this.delivery : 0;
  },
  totals(quantities) {
    let count = 0, subtotal = 0;
    for (const oil of this.oils) {
      const quantity = quantities[oil.id] || 0;
      count += quantity;
      subtotal += quantity * oil.price;
    }
    const fee = this.deliveryFor(subtotal);
    return {count, subtotal, fee, total: subtotal + fee};
  },
  oils: [
    {
      id: "biancolilla",
      name: "Biancolilla",
      price: 24,
      taste: "Mild",
      label: "sky-blue",
      dish: "Focaccia",
      use: "Dip warm focaccia into this gentle oil.",
      pairing: "Dip torn focaccia in a shallow dish of Biancolilla. Its mild flavour lets the rosemary and salt come through.",
      description: "Our milder Sicilian olive oil. Pour a little into a saucer for warm bread, or spoon it over fresh ricotta.",
      alt: "Biancolilla beside a dish of olive oil and torn focaccia in the shade of an olive branch"
    },
    {
      id: "tonda-iblea",
      name: "Tonda Iblea",
      price: 29,
      taste: "Peppery",
      label: "lemon-yellow",
      dish: "Tomato salad",
      use: "Give ripe tomatoes a peppery finish.",
      pairing: "Slice ripe tomatoes and add basil and a pinch of salt. Drizzle Tonda Iblea over the top just before serving for a peppery finish.",
      description: "Our peppery Sicilian olive oil. Drizzle it over ripe tomatoes and basil, or stir a little into a bowl of warm beans.",
      alt: "Tonda Iblea with a plate of sliced tomatoes, basil and olive oil on a sunlit stone table"
    }
  ]
});
