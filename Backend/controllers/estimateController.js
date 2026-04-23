/**
 * Rule-based estimation.
 * - Items have a size: small, medium, large — affects boxes needed and per-item cost.
 * - Cost = base + (distance_km * rate) + (boxes * perBox)
 * - Truck size: small <=20 boxes, medium 21-50, large >50
 */

const TRUCK_RATES = {
  small: { base: 500, perKm: 8, perBox: 20, maxBoxes: 20 },
  medium: { base: 800, perKm: 12, perBox: 15, maxBoxes: 50 },
  large: { base: 1200, perKm: 18, perBox: 12, maxBoxes: 100 },
};

const ITEM_SIZE_CONFIG = {
  small:  { boxesPerItem: 0.3, label: 'Small (clothes, books, kitchenware)' },
  medium: { boxesPerItem: 1,   label: 'Medium (appliances, furniture parts)' },
  large:  { boxesPerItem: 2.5, label: 'Large (beds, sofas, wardrobes)' },
};

export const predictTruckSize = (estimatedBoxes) => {
  if (estimatedBoxes <= 20) return 'small';
  if (estimatedBoxes <= 50) return 'medium';
  return 'large';
};

export const estimateBoxes = (itemCount, itemSize) => {
  if (!itemCount || itemCount < 1) return 1;
  const config = ITEM_SIZE_CONFIG[itemSize] || ITEM_SIZE_CONFIG.medium;
  return Math.max(1, Math.ceil(itemCount * config.boxesPerItem));
};

export const estimateCost = (req, res) => {
  const { distance_km, item_count, item_size, truck_type } = req.body;
  const dist = parseFloat(distance_km) || 0;
  const items = parseInt(item_count, 10) || 1;
  const size = ITEM_SIZE_CONFIG[item_size] ? item_size : 'medium';
  const boxes = estimateBoxes(items, size);
  const truck = (truck_type && TRUCK_RATES[truck_type]) ? truck_type : predictTruckSize(boxes);
  const rate = TRUCK_RATES[truck];
  const cost = rate.base + (dist * rate.perKm) + (boxes * rate.perBox);
  res.status(200).json({
    estimated_cost: Math.round(cost),
    estimated_boxes: boxes,
    truck_type: truck,
    item_size: size,
    distance_km: dist,
    item_count: items,
  });
};

// Image upload: count images and map to item types (basic: 1 image = 1 "item" / box)
// Multer will be used in route; here we just return count and suggested boxes
export const processImages = (req, res) => {
  const files = req.files || [];
  const count = files.length;
  const filenames = files.map(f => f.filename);
  const estimatedBoxes = Math.max(1, count);
  const truck_type = predictTruckSize(estimatedBoxes);
  res.status(200).json({
    image_count: count,
    image_files: filenames,
    estimated_boxes: estimatedBoxes,
    truck_type,
    message: `Images received (${count})`,
  });
};

// Distance only - optional: accept from frontend or use placeholder
// (Google Maps API would go here; for college project we accept distance from frontend)
export const getDistance = (req, res) => {
  const { from_lat, from_lng, to_lat, to_lng } = req.query;
  if (from_lat && from_lng && to_lat && to_lng) {
    // Simple Haversine approximation (km)
    const R = 6371;
    const dLat = (parseFloat(to_lat) - parseFloat(from_lat)) * Math.PI / 180;
    const dLon = (parseFloat(to_lng) - parseFloat(from_lng)) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(parseFloat(from_lat) * Math.PI / 180) * Math.cos(parseFloat(to_lat) * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance_km = R * c;
    return res.status(200).json({ distance_km: Math.round(distance_km * 100) / 100 });
  }
  res.status(200).json({ distance_km: 0, message: 'Send from_lat, from_lng, to_lat, to_lng for distance' });
};
