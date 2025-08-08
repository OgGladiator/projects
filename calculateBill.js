function getFormattedBillBasic(bill, items) {
  return {
    ...bill,
    billItems: bill.billItems.map(billItem => {
      const item = items.find(i => i.id === billItem.id);
      return {
        id: billItem.id,
        name: item ? item.itemName : "Unknown Item",
        quantity: billItem.quantity
      };
    })
  };
}

function getFormattedBillWithAmount(bill, items, categories) {
  let totalAmount = 0;

  const detailedBillItems = bill.billItems.map(billItem => {
    const item = items.find(i => i.id === billItem.id);

    if (!item) return null;

    const itemRate = item.rate;
    const quantity = billItem.quantity;

    // Compute base amount
    let amount = itemRate * quantity;

    // Apply discount
    if (billItem.discount) {
      const { rate, isInPercent } = billItem.discount;
      if (isInPercent === 'Y') {
        amount -= (amount * rate) / 100;
      } else {
        amount -= rate;
      }
    }

    // Add taxes
    if (item.taxes) {
      for (const tax of item.taxes) {
        if (tax.isInPercent === 'Y') {
          amount += (amount * tax.rate) / 100;
        } else {
          amount += tax.rate;
        }
      }
    }

    // Add to total
    totalAmount += amount;

    // Find category info
    const category = categories.find(cat => cat.id === item.category.categoryId);

    return {
      id: billItem.id,
      name: item.itemName,
      quantity: quantity,
      discount: billItem.discount || null,
      taxes: item.taxes || [],
      amount: parseFloat(amount.toFixed(2)),
      superCategoryName: category?.superCategory?.superCategoryName || '',
      categoryName: category?.categoryName || ''
    };
  }).filter(Boolean);

  return {
    id: bill.id,
    billNumber: bill.billNumber,
    opentime: bill.opentime,
    customerName: bill.customerName,
    billItems: detailedBillItems,
    "Total Amount": parseFloat(totalAmount.toFixed(2))
  };
}
