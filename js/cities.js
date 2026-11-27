/**
 * Curated gazetteer of 125+ major Indian & international cities with exact
 * latitude, longitude, and standard UTC timezone offset, plus an optional
 * online OpenStreetMap Nominatim lookup fallback.
 */

export const CITIES = [
  // India — Metros & Capitals
  { name: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6139, lon: 77.2090, tz: 5.5 },
  { name: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777, tz: 5.5 },
  { name: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, tz: 5.5 },
  { name: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, tz: 5.5 },
  { name: 'Kolkata', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, tz: 5.5 },
  { name: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867, tz: 5.5 },
  { name: 'Pune', state: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tz: 5.5 },
  { name: 'Ahmedabad', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tz: 5.5 },
  { name: 'Jaipur', state: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tz: 5.5 },
  { name: 'Lucknow', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lon: 80.9462, tz: 5.5 },

  // India — Major Cities across all states
  { name: 'Varanasi', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, tz: 5.5 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, tz: 5.5 },
  { name: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lon: 82.1998, tz: 5.5 },
  { name: 'Agra', state: 'Uttar Pradesh', country: 'India', lat: 27.1767, lon: 78.0081, tz: 5.5 },
  { name: 'Kanpur', state: 'Uttar Pradesh', country: 'India', lat: 26.4499, lon: 80.3319, tz: 5.5 },
  { name: 'Noida', state: 'Uttar Pradesh', country: 'India', lat: 28.5355, lon: 77.3910, tz: 5.5 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', country: 'India', lat: 28.6692, lon: 77.4538, tz: 5.5 },
  { name: 'Mathura', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lon: 77.6737, tz: 5.5 },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India', lat: 26.7606, lon: 83.3732, tz: 5.5 },
  { name: 'Meerut', state: 'Uttar Pradesh', country: 'India', lat: 28.9845, lon: 77.7064, tz: 5.5 },
  { name: 'Bareilly', state: 'Uttar Pradesh', country: 'India', lat: 28.3670, lon: 79.4304, tz: 5.5 },
  { name: 'Gurugram', state: 'Haryana', country: 'India', lat: 28.4595, lon: 77.0266, tz: 5.5 },
  { name: 'Faridabad', state: 'Haryana', country: 'India', lat: 28.4089, lon: 77.3178, tz: 5.5 },
  { name: 'Chandigarh', state: 'Chandigarh', country: 'India', lat: 30.7333, lon: 76.7794, tz: 5.5 },
  { name: 'Amritsar', state: 'Punjab', country: 'India', lat: 31.6340, lon: 74.8723, tz: 5.5 },
  { name: 'Ludhiana', state: 'Punjab', country: 'India', lat: 30.9010, lon: 75.8573, tz: 5.5 },
  { name: 'Jalandhar', state: 'Punjab', country: 'India', lat: 31.3260, lon: 75.5762, tz: 5.5 },
  { name: 'Patiala', state: 'Punjab', country: 'India', lat: 30.3398, lon: 76.3869, tz: 5.5 },
  { name: 'Shimla', state: 'Himachal Pradesh', country: 'India', lat: 31.1048, lon: 77.1734, tz: 5.5 },
  { name: 'Dehradun', state: 'Uttarakhand', country: 'India', lat: 30.3165, lon: 78.0322, tz: 5.5 },
  { name: 'Haridwar', state: 'Uttarakhand', country: 'India', lat: 29.9457, lon: 78.1642, tz: 5.5 },
  { name: 'Rishikesh', state: 'Uttarakhand', country: 'India', lat: 30.0869, lon: 78.2676, tz: 5.5 },
  { name: 'Srinagar', state: 'Jammu & Kashmir', country: 'India', lat: 34.0837, lon: 74.7973, tz: 5.5 },
  { name: 'Jammu', state: 'Jammu & Kashmir', country: 'India', lat: 32.7266, lon: 74.8570, tz: 5.5 },
  { name: 'Ujjain', state: 'Madhya Pradesh', country: 'India', lat: 23.1765, lon: 75.7885, tz: 5.5 },
  { name: 'Indore', state: 'Madhya Pradesh', country: 'India', lat: 22.7196, lon: 75.8577, tz: 5.5 },
  { name: 'Bhopal', state: 'Madhya Pradesh', country: 'India', lat: 23.2599, lon: 77.4126, tz: 5.5 },
  { name: 'Gwalior', state: 'Madhya Pradesh', country: 'India', lat: 26.2183, lon: 78.1828, tz: 5.5 },
  { name: 'Jabalpur', state: 'Madhya Pradesh', country: 'India', lat: 23.1815, lon: 79.9864, tz: 5.5 },
  { name: 'Raipur', state: 'Chhattisgarh', country: 'India', lat: 21.2514, lon: 81.6296, tz: 5.5 },
  { name: 'Bilaspur', state: 'Chhattisgarh', country: 'India', lat: 22.0797, lon: 82.1391, tz: 5.5 },
  { name: 'Jodhpur', state: 'Rajasthan', country: 'India', lat: 26.2389, lon: 73.0243, tz: 5.5 },
  { name: 'Udaipur', state: 'Rajasthan', country: 'India', lat: 24.5854, lon: 73.7125, tz: 5.5 },
  { name: 'Kota', state: 'Rajasthan', country: 'India', lat: 25.2138, lon: 75.8648, tz: 5.5 },
  { name: 'Ajmer', state: 'Rajasthan', country: 'India', lat: 26.4499, lon: 74.6399, tz: 5.5 },
  { name: 'Bikaner', state: 'Rajasthan', country: 'India', lat: 28.0229, lon: 73.3119, tz: 5.5 },
  { name: 'Surat', state: 'Gujarat', country: 'India', lat: 21.1702, lon: 72.8311, tz: 5.5 },
  { name: 'Vadodara', state: 'Gujarat', country: 'India', lat: 22.3072, lon: 73.1812, tz: 5.5 },
  { name: 'Rajkot', state: 'Gujarat', country: 'India', lat: 22.3039, lon: 70.8022, tz: 5.5 },
  { name: 'Gandhinagar', state: 'Gujarat', country: 'India', lat: 23.2156, lon: 72.6369, tz: 5.5 },
  { name: 'Bhavnagar', state: 'Gujarat', country: 'India', lat: 21.7645, lon: 72.1519, tz: 5.5 },
  { name: 'Dwarka', state: 'Gujarat', country: 'India', lat: 22.2442, lon: 68.9685, tz: 5.5 },
  { name: 'Nagpur', state: 'Maharashtra', country: 'India', lat: 21.1458, lon: 79.0882, tz: 5.5 },
  { name: 'Nashik', state: 'Maharashtra', country: 'India', lat: 19.9975, lon: 73.7898, tz: 5.5 },
  { name: 'Thane', state: 'Maharashtra', country: 'India', lat: 19.2183, lon: 72.9781, tz: 5.5 },
  { name: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', country: 'India', lat: 19.8762, lon: 75.3433, tz: 5.5 },
  { name: 'Kolhapur', state: 'Maharashtra', country: 'India', lat: 16.7050, lon: 74.2433, tz: 5.5 },
  { name: 'Solapur', state: 'Maharashtra', country: 'India', lat: 17.6599, lon: 75.9064, tz: 5.5 },
  { name: 'Panaji', state: 'Goa', country: 'India', lat: 15.4909, lon: 73.8278, tz: 5.5 },
  { name: 'Patna', state: 'Bihar', country: 'India', lat: 25.5941, lon: 85.1376, tz: 5.5 },
  { name: 'Gaya', state: 'Bihar', country: 'India', lat: 24.7914, lon: 85.0002, tz: 5.5 },
  { name: 'Muzaffarpur', state: 'Bihar', country: 'India', lat: 26.1197, lon: 85.3910, tz: 5.5 },
  { name: 'Ranchi', state: 'Jharkhand', country: 'India', lat: 23.3441, lon: 85.3096, tz: 5.5 },
  { name: 'Jamshedpur', state: 'Jharkhand', country: 'India', lat: 22.8046, lon: 86.2029, tz: 5.5 },
  { name: 'Dhanbad', state: 'Jharkhand', country: 'India', lat: 23.7957, lon: 86.4304, tz: 5.5 },
  { name: 'Bhubaneswar', state: 'Odisha', country: 'India', lat: 20.2961, lon: 85.8245, tz: 5.5 },
  { name: 'Puri', state: 'Odisha', country: 'India', lat: 19.8135, lon: 85.8312, tz: 5.5 },
  { name: 'Cuttack', state: 'Odisha', country: 'India', lat: 20.4625, lon: 85.8830, tz: 5.5 },
  { name: 'Siliguri', state: 'West Bengal', country: 'India', lat: 26.7271, lon: 88.3953, tz: 5.5 },
  { name: 'Durgapur', state: 'West Bengal', country: 'India', lat: 23.5204, lon: 87.3119, tz: 5.5 },
  { name: 'Guwahati', state: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, tz: 5.5 },
  { name: 'Shillong', state: 'Meghalaya', country: 'India', lat: 25.5788, lon: 91.8933, tz: 5.5 },
  { name: 'Agartala', state: 'Tripura', country: 'India', lat: 23.8315, lon: 91.2868, tz: 5.5 },
  { name: 'Imphal', state: 'Manipur', country: 'India', lat: 24.8170, lon: 93.9368, tz: 5.5 },
  { name: 'Gangtok', state: 'Sikkim', country: 'India', lat: 27.3389, lon: 88.6065, tz: 5.5 },

  // South India
  { name: 'Coimbatore', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lon: 76.9558, tz: 5.5 },
  { name: 'Madurai', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lon: 78.1198, tz: 5.5 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', country: 'India', lat: 10.7905, lon: 78.7047, tz: 5.5 },
  { name: 'Salem', state: 'Tamil Nadu', country: 'India', lat: 11.6643, lon: 78.1460, tz: 5.5 },
  { name: 'Kanchipuram', state: 'Tamil Nadu', country: 'India', lat: 12.8342, lon: 79.7036, tz: 5.5 },
  { name: 'Thanjavur', state: 'Tamil Nadu', country: 'India', lat: 10.7870, lon: 79.1378, tz: 5.5 },
  { name: 'Tirunelveli', state: 'Tamil Nadu', country: 'India', lat: 8.7139, lon: 77.7567, tz: 5.5 },
  { name: 'Vellore', state: 'Tamil Nadu', country: 'India', lat: 12.9165, lon: 79.1325, tz: 5.5 },
  { name: 'Puducherry', state: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, tz: 5.5 },
  { name: 'Mysuru', state: 'Karnataka', country: 'India', lat: 12.2958, lon: 76.6394, tz: 5.5 },
  { name: 'Mangaluru', state: 'Karnataka', country: 'India', lat: 12.9141, lon: 74.8560, tz: 5.5 },
  { name: 'Hubballi', state: 'Karnataka', country: 'India', lat: 15.3647, lon: 75.1240, tz: 5.5 },
  { name: 'Udupi', state: 'Karnataka', country: 'India', lat: 13.3409, lon: 74.7421, tz: 5.5 },
  { name: 'Belagavi', state: 'Karnataka', country: 'India', lat: 15.8497, lon: 74.4977, tz: 5.5 },
  { name: 'Kochi', state: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, tz: 5.5 },
  { name: 'Thiruvananthapuram', state: 'Kerala', country: 'India', lat: 8.5241, lon: 76.9366, tz: 5.5 },
  { name: 'Kozhikode', state: 'Kerala', country: 'India', lat: 11.2588, lon: 75.7804, tz: 5.5 },
  { name: 'Thrissur', state: 'Kerala', country: 'India', lat: 10.5276, lon: 76.2144, tz: 5.5 },
  { name: 'Kollam', state: 'Kerala', country: 'India', lat: 8.8932, lon: 76.6141, tz: 5.5 },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lon: 83.2185, tz: 5.5 },
  { name: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', lat: 16.5062, lon: 80.6480, tz: 5.5 },
  { name: 'Tirupati', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lon: 79.4192, tz: 5.5 },
  { name: 'Guntur', state: 'Andhra Pradesh', country: 'India', lat: 16.3067, lon: 80.4365, tz: 5.5 },
  { name: 'Warangal', state: 'Telangana', country: 'India', lat: 17.9689, lon: 79.5941, tz: 5.5 },

  // South Asia & Global Diaspora Hubs
  { name: 'Kathmandu', state: 'Bagmati', country: 'Nepal', lat: 27.7172, lon: 85.3240, tz: 5.75 },
  { name: 'Colombo', state: 'Western', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 5.5 },
  { name: 'Dhaka', state: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 6.0 },
  { name: 'Dubai', state: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, tz: 4.0 },
  { name: 'Abu Dhabi', state: 'Abu Dhabi', country: 'UAE', lat: 24.4539, lon: 54.3773, tz: 4.0 },
  { name: 'Doha', state: 'Doha', country: 'Qatar', lat: 25.2854, lon: 51.5310, tz: 3.0 },
  { name: 'Riyadh', state: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 3.0 },
  { name: 'Singapore', state: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 8.0 },
  { name: 'Kuala Lumpur', state: 'Federal Territory', country: 'Malaysia', lat: 3.1390, lon: 101.6869, tz: 8.0 },
  { name: 'Bangkok', state: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 7.0 },
  { name: 'Tokyo', state: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 9.0 },
  { name: 'Sydney', state: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 10.0 },
  { name: 'Melbourne', state: 'VIC', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 10.0 },
  { name: 'Auckland', state: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 12.0 },
  { name: 'London', state: 'England', country: 'UK', lat: 51.5072, lon: -0.1276, tz: 0.0 },
  { name: 'Birmingham', state: 'England', country: 'UK', lat: 52.4862, lon: -1.8904, tz: 0.0 },
  { name: 'Paris', state: 'Île-de-France', country: 'France', lat: 48.8566, lon: 2.3522, tz: 1.0 },
  { name: 'Berlin', state: 'Berlin', country: 'Germany', lat: 52.5200, lon: 13.4050, tz: 1.0 },
  { name: 'Amsterdam', state: 'North Holland', country: 'Netherlands', lat: 52.3676, lon: 4.9041, tz: 1.0 },
  { name: 'Zurich', state: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 1.0 },
  { name: 'New York', state: 'NY', country: 'USA', lat: 40.7128, lon: -74.0060, tz: -5.0 },
  { name: 'San Francisco', state: 'CA', country: 'USA', lat: 37.7749, lon: -122.4194, tz: -8.0 },
  { name: 'Los Angeles', state: 'CA', country: 'USA', lat: 34.0522, lon: -118.2437, tz: -8.0 },
  { name: 'Chicago', state: 'IL', country: 'USA', lat: 41.8781, lon: -87.6298, tz: -6.0 },
  { name: 'Houston', state: 'TX', country: 'USA', lat: 29.7604, lon: -95.3698, tz: -6.0 },
  { name: 'Dallas', state: 'TX', country: 'USA', lat: 32.7767, lon: -96.7970, tz: -6.0 },
  { name: 'Seattle', state: 'WA', country: 'USA', lat: 47.6062, lon: -122.3321, tz: -8.0 },
  { name: 'Atlanta', state: 'GA', country: 'USA', lat: 33.7490, lon: -84.3880, tz: -5.0 },
  { name: 'Boston', state: 'MA', country: 'USA', lat: 42.3601, lon: -71.0589, tz: -5.0 },
  { name: 'Toronto', state: 'ON', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: -5.0 },
  { name: 'Vancouver', state: 'BC', country: 'Canada', lat: 49.2827, lon: -123.1207, tz: -8.0 },
  { name: 'Nairobi', state: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, tz: 3.0 },
  { name: 'Johannesburg', state: 'Gauteng', country: 'South Africa', lat: -26.2041, lon: 28.0473, tz: 2.0 },
];

export function formatCityLabel(city) {
  return city.state && city.state !== city.name
    ? `${city.name}, ${city.state}, ${city.country}`
    : `${city.name}, ${city.country}`;
}

export function searchLocalCities(query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES.slice(0, limit);

  const scored = [];
  for (const c of CITIES) {
    const nameL = c.name.toLowerCase();
    const stateL = (c.state || '').toLowerCase();
    const countryL = (c.country || '').toLowerCase();
    const full = `${nameL} ${stateL} ${countryL}`;

    if (nameL.startsWith(q)) scored.push({ city: c, score: 100 - nameL.length });
    else if (nameL.includes(q)) scored.push({ city: c, score: 60 });
    else if (full.includes(q)) scored.push({ city: c, score: 30 });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.city);
}

/**
 * Optional online geocoding fallback via OpenStreetMap Nominatim.
 * Estimates solar-longitude-based timezone offset if outside India.
 */
export async function searchRemoteCities(query) {
  const q = query.trim();
  if (q.length < 3) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const items = await res.json();
    return items.map((item) => {
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      const country = item.address?.country || '';
      const state = item.address?.state || item.address?.county || '';
      const name =
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.display_name.split(',')[0];
      // Use IST (5.5) for India, otherwise nearest 0.5h longitude approximation
      const tz =
        country.toLowerCase() === 'india'
          ? 5.5
          : Math.round((lon / 15) * 2) / 2;
      return { name, state, country, lat, lon, tz, remote: true };
    });
  } catch {
    return [];
  }
}
