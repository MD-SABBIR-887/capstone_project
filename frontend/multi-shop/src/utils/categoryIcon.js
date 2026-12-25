/** Pick an <Icon> name for a category from its name (categories have no pictures yet). */
export function categoryIcon(name = '') {
  const n = name.toLowerCase();
  if (/(cloth|shirt|saree|panjabi|fashion|wear)/.test(n)) return 'shirt';
  if (/(electr|phone|gadget|audio)/.test(n)) return 'buds';
  if (/(home|kitchen|pottery|decor)/.test(n)) return 'home';
  if (/(grocer|food|oil|spice|rice)/.test(n)) return 'bottle';
  if (/(book|station)/.test(n)) return 'book';
  if (/(beauty|skin|hair|care)/.test(n)) return 'leaf';
  if (/(gift)/.test(n)) return 'gift';
  if (/(textile|fabric|kantha)/.test(n)) return 'fabric';
  return 'bag';
}
