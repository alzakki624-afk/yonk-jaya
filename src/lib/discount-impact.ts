// Line discounts can allocate fractions of a rupiah to the selected category.
// Round once after aggregation, consistently with the reported KPI.
export function discountImpact(revenue: number, cost: number, input: string) {
  const sales = Math.round(revenue);
  const hpp = Math.round(cost);
  const discount = Number(input);
  if (
    !/^\d+$/.test(input) ||
    ![sales, hpp, discount].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    discount > sales
  )
    return null;
  const net = sales - discount;
  const gross = net - hpp;
  return {
    net,
    gross,
    margin: net ? Math.round((gross / net) * 10000) / 100 : null,
    ceiling: sales >= hpp ? sales - hpp : null,
  };
}
