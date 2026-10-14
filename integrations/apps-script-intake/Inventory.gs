/** Replace only the existing getInventory function in private Script A's Code.gs. */
function getInventory() {
  const result = {
    FIRST: { EARLY: { sold: 0, capacity: 25 }, REGULAR: { sold: 0, capacity: 75 } },
    SECOND: { EARLY: { sold: 0, capacity: 10 }, REGULAR: { sold: 0, capacity: 65 } }
  };
  records().forEach(row => {
    if (String(row[16]).trim().toUpperCase() !== 'PAID_CONFIRMED') return;
    const year = String(row[2]).trim().toUpperCase();
    const tier = String(row[12]).trim().toUpperCase();
    if (result[year] && result[year][tier]) result[year][tier].sold++;
  });
  return result;
}
