interface Order {
  customer: string;
  minutes: number;
}

function mergeSort(orders: readonly Order[]): readonly Order[] {
  if (orders.length <= 1) return orders;
  const middle = Math.floor(orders.length / 2);
  return merge(mergeSort(orders.slice(0, middle)), mergeSort(orders.slice(middle)));
}

function merge(left: readonly Order[], right: readonly Order[]): Order[] {
  const merged: Order[] = [];
  let l = 0;
  let r = 0;
  while (l < left.length && r < right.length) {
    if (left[l].minutes <= right[r].minutes) merged.push(left[l++]);
    else merged.push(right[r++]);
  }
  return [...merged, ...left.slice(l), ...right.slice(r)];
}

const orders = [
  { customer: 'Ana', minutes: 20 },
  { customer: 'Bo', minutes: 5 },
  { customer: 'Cy', minutes: 20 },
  { customer: 'Di', minutes: 10 },
  { customer: 'Eve', minutes: 5 },
];
const sorted = mergeSort(orders);
console.log(sorted.map(({ customer, minutes }) => `${customer} ${minutes}`).join(', '));
