import { pool } from './pool.js';

// Placeholder images (Unsplash direct links) — swap for real Cloudinary photos later.
const PLACEHOLDER = (seed) => `https://images.unsplash.com/${seed}?auto=format&fit=crop&w=1200&q=80`;

const cars = [
  {
    make: 'Toyota', model: 'Land Cruiser Prado', year: 2023, price: 68500, mileage: 12000,
    fuel_type: 'diesel', transmission: 'automatic', body_type: 'suv',
    condition: 'used', color: 'Pearl White', vin: 'JTEBU5JR0N5123456',
    description: 'Impeccably maintained Land Cruiser Prado with full service history. A dependable, powerful SUV built for both city comfort and rugged terrain.',
    featured: true, status: 'available',
    cover: PLACEHOLDER('photo-1519641471654-76ce0107ad1b'),
  },
  {
    make: 'Mercedes-Benz', model: 'E-Class E350', year: 2022, price: 54900, mileage: 18500,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'sedan',
    condition: 'used', color: 'Obsidian Black', vin: 'WDDZF4JB0JA123457',
    description: 'A refined executive sedan combining German engineering with plush luxury. Leather interior, panoramic sunroof, and Burmester sound system.',
    featured: true, status: 'available',
    cover: PLACEHOLDER('photo-1618843479313-40f8afb4b4d8'),
  },
  {
    make: 'BMW', model: 'X5 xDrive40i', year: 2024, price: 72000, mileage: 4200,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'suv',
    condition: 'new', color: 'Alpine White', vin: '5UXCR6C09N9123458',
    description: 'Near-new BMW X5 with the latest driver-assist tech, adaptive suspension, and a commanding presence on any road.',
    featured: true, status: 'available',
    cover: PLACEHOLDER('photo-1555215695-3004980ad54e'),
  },
  {
    make: 'Toyota', model: 'Corolla', year: 2021, price: 18900, mileage: 32000,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'sedan',
    condition: 'used', color: 'Silver Metallic', vin: '2T1BURHE0MC123459',
    description: 'Reliable and fuel-efficient — the Corolla remains one of the smartest choices for daily driving and long-term value.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1623869675184-0b4b2eec2ec4'),
  },
  {
    make: 'Ford', model: 'F-150 XLT', year: 2022, price: 44500, mileage: 21000,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'truck',
    condition: 'used', color: 'Race Red', vin: '1FTFW1E50NKE12345',
    description: 'Rugged and capable, this F-150 XLT is ready for heavy-duty work or weekend adventures, with a spacious crew cab.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1595758228888-2ebcc0079342'),
  },
  {
    make: 'Tesla', model: 'Model 3', year: 2023, price: 41200, mileage: 9800,
    fuel_type: 'electric', transmission: 'automatic', body_type: 'sedan',
    condition: 'used', color: 'Deep Blue Metallic', vin: '5YJ3E1EA0PF123461',
    description: 'Zero-emission performance sedan with Autopilot, minimalist interior, and industry-leading range on a single charge.',
    featured: true, status: 'available',
    cover: PLACEHOLDER('photo-1560958089-b8a1929cea89'),
  },
  {
    make: 'Honda', model: 'CR-V', year: 2021, price: 26700, mileage: 27500,
    fuel_type: 'hybrid', transmission: 'automatic', body_type: 'suv',
    condition: 'used', color: 'Modern Steel', vin: '2HKRW2H50MH123462',
    description: 'A practical family SUV with excellent fuel economy, spacious cargo room, and Honda\'s renowned reliability.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1568844293986-8d0400bd4745'),
  },
  {
    make: 'Volkswagen', model: 'Golf GTI', year: 2020, price: 23800, mileage: 35200,
    fuel_type: 'petrol', transmission: 'manual', body_type: 'hatchback',
    condition: 'used', color: 'Tornado Red', vin: '3VW447AU0LM123463',
    description: 'The hot hatch that started it all — sharp handling, turbocharged punch, and everyday practicality in one package.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1541899481282-d53bffe3c35d'),
  },
  {
    make: 'Audi', model: 'A6 Quattro', year: 2023, price: 58900, mileage: 15600,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'sedan',
    condition: 'used', color: 'Glacier White', vin: 'WAUL2AF20PN123464',
    description: 'Elegant, tech-forward, and all-wheel-drive confident — the A6 Quattro is understated luxury done right.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1580273916550-e323be2ae537'),
  },
  {
    make: 'Jeep', model: 'Wrangler Rubicon', year: 2022, price: 47500, mileage: 19200,
    fuel_type: 'petrol', transmission: 'automatic', body_type: 'suv',
    condition: 'used', color: 'Sarge Green', vin: '1C4HJXFG0NW123465',
    description: 'Built for the trail and styled for the street. Removable top, locking differentials, and unmatched off-road cred.',
    featured: false, status: 'available',
    cover: PLACEHOLDER('photo-1601362840469-51e4d8d58785'),
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding demo cars...');
    await client.query('BEGIN');

    // Clear existing demo data (safe for repeated runs in dev)
    await client.query('DELETE FROM inquiries');
    await client.query('DELETE FROM car_images');
    await client.query('DELETE FROM cars');

    for (const car of cars) {
      const result = await client.query(
        `INSERT INTO cars
          (make, model, year, price, mileage, fuel_type, transmission, body_type,
           condition, color, vin, description, featured, status, cover_image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         RETURNING id`,
        [car.make, car.model, car.year, car.price, car.mileage, car.fuel_type,
         car.transmission, car.body_type, car.condition, car.color, car.vin,
         car.description, car.featured, car.status, car.cover]
      );
      const carId = result.rows[0].id;

      // Add 2 gallery images per car (cover + 1 variant) for demo purposes
      await client.query(
        `INSERT INTO car_images (car_id, image_url, sort_order) VALUES ($1, $2, 0), ($1, $2, 1)`,
        [carId, car.cover]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Seeded ${cars.length} cars successfully.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
