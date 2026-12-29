import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { priceBreakdown } from "../src/lib/format";

const prisma = new PrismaClient();

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;

const PHOTOS = [
  "1505691938895-1758d7feb511",
  "1512917774080-9991f1c4c750",
  "1564013799919-ab600027ffc6",
  "1600596542815-ffad4c1539a9",
  "1568605114967-8130f3a36994",
  "1570129477492-45c003edd2be",
  "1580587771525-78b9dba3b914",
  "1449844908441-8829872d2607",
  "1502672260266-1c1ef2d93688",
  "1522708323590-d24dbb6b0267",
  "1493809842364-78817add7ffb",
  "1499793983690-e29da59ef1c2",
  "1510798831971-661eb04b3739",
  "1518780664697-55e3ad937233",
  "1520250497591-112f2f40a3f4",
  "1542314831-068cd1dbfeeb",
  "1566073771259-6a8506099945",
  "1600585154340-be6161a56a0c",
  "1600607687939-ce8a6c25118c",
  "1613490493576-7fde63acd811",
  "1613977257363-707ba9348227",
  "1586023492125-27b2c045efd7",
  "1560448204-e02f11c3d0e2",
  "1556020685-ae41abfc9365",
  "1505693416388-ac5ce068fe85",
  "1484154218962-a197022b5858",
  "1540518614846-7eded433c457",
  "1595526114035-0d45ed16cfbf",
];

type Seed = {
  title: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  category: string;
  propertyType: string;
  placeType: string;
  price: number;
  oldPrice?: number;
  rareFind?: boolean;
};

const LISTINGS: Seed[] = [
  { title: "Tranquil Waterfront Dome", city: "Groveland", country: "California", lat: 37.84, lng: -120.23, category: "Domes", propertyType: "House", placeType: "Entire home", price: 289, rareFind: true },
  { title: "Glacier Pines Cabin (New Hot Tub Installed!)", city: "Truckee", country: "California", lat: 39.33, lng: -120.18, category: "Cabins", propertyType: "House", placeType: "Entire cabin", price: 440, oldPrice: 500 },
  { title: "Private room in San Francisco", city: "San Francisco", country: "California", lat: 37.77, lng: -122.42, category: "Trending", propertyType: "Apartment", placeType: "Private room", price: 120, oldPrice: 160 },
  { title: "Cliffside Ocean View Villa", city: "Malibu", country: "California", lat: 34.03, lng: -118.78, category: "Beachfront", propertyType: "House", placeType: "Entire villa", price: 980 },
  { title: "Lakefront A-Frame with Dock", city: "Lake Tahoe", country: "California", lat: 39.09, lng: -120.03, category: "Lakefront", propertyType: "House", placeType: "Entire home", price: 365 },
  { title: "Redwood Treehouse Hideaway", city: "Big Sur", country: "California", lat: 36.27, lng: -121.81, category: "Amazing views", propertyType: "Guesthouse", placeType: "Entire guesthouse", price: 410, rareFind: true },
  { title: "Desert Glass Dome under the Stars", city: "Joshua Tree", country: "California", lat: 34.13, lng: -116.31, category: "Domes", propertyType: "House", placeType: "Entire home", price: 315 },
  { title: "Portuguese Villa near Candolim Beach", city: "Goa", country: "India", lat: 15.52, lng: 73.76, category: "Beachfront", propertyType: "House", placeType: "Entire villa", price: 140 },
  { title: "Himalayan Wooden Cottage", city: "Manali", country: "India", lat: 32.24, lng: 77.19, category: "Cabins", propertyType: "House", placeType: "Entire cottage", price: 75 },
  { title: "Lake Pichola Heritage Haveli", city: "Udaipur", country: "India", lat: 24.58, lng: 73.68, category: "Castles", propertyType: "Hotel", placeType: "Room in heritage hotel", price: 160, rareFind: true },
  { title: "Pink City Courtyard Home", city: "Jaipur", country: "India", lat: 26.91, lng: 75.79, category: "Trending", propertyType: "House", placeType: "Entire home", price: 90 },
  { title: "Ganga View Riverside Tiny Home", city: "Rishikesh", country: "India", lat: 30.09, lng: 78.27, category: "Tiny homes", propertyType: "Guesthouse", placeType: "Entire guesthouse", price: 55 },
  { title: "Backwater Houseboat Retreat", city: "Alleppey", country: "India", lat: 9.5, lng: 76.34, category: "Lakefront", propertyType: "Hotel", placeType: "Private houseboat", price: 130 },
  { title: "Jungle Casita with Cenote Pool", city: "Tulum", country: "Mexico", lat: 20.21, lng: -87.46, category: "Amazing pools", propertyType: "House", placeType: "Entire home", price: 260 },
  { title: "Whitewashed Cave House", city: "Santorini", country: "Greece", lat: 36.39, lng: 25.46, category: "Amazing views", propertyType: "House", placeType: "Entire cave house", price: 520, oldPrice: 600 },
  { title: "Ubud Rice Terrace Pool Villa", city: "Bali", country: "Indonesia", lat: -8.51, lng: 115.26, category: "Amazing pools", propertyType: "House", placeType: "Entire villa", price: 210 },
  { title: "Machiya Townhouse in Gion", city: "Kyoto", country: "Japan", lat: 35.0, lng: 135.77, category: "Trending", propertyType: "House", placeType: "Entire townhouse", price: 280 },
  { title: "Camps Bay Sunset Apartment", city: "Cape Town", country: "South Africa", lat: -33.95, lng: 18.38, category: "Beachfront", propertyType: "Apartment", placeType: "Entire apartment", price: 190 },
  { title: "Northern Lights Glass Cabin", city: "Reykjavik", country: "Iceland", lat: 64.15, lng: -21.94, category: "Domes", propertyType: "House", placeType: "Entire cabin", price: 470, rareFind: true },
  { title: "Rocky Mountain Log Chalet", city: "Banff", country: "Canada", lat: 51.18, lng: -115.57, category: "Cabins", propertyType: "House", placeType: "Entire chalet", price: 390 },
  { title: "Positano Lemon Grove Suite", city: "Amalfi", country: "Italy", lat: 40.63, lng: 14.6, category: "Amazing views", propertyType: "Apartment", placeType: "Entire apartment", price: 340 },
  { title: "Medieval Castle Tower Room", city: "Sintra", country: "Portugal", lat: 38.8, lng: -9.39, category: "Castles", propertyType: "Hotel", placeType: "Room in castle", price: 230 },
  { title: "Tiny Cabin by the Lake", city: "Queenstown", country: "New Zealand", lat: -45.03, lng: 168.66, category: "Tiny homes", propertyType: "Guesthouse", placeType: "Entire tiny home", price: 145 },
  { title: "Farmhouse among the Vineyards", city: "Napa", country: "California", lat: 38.3, lng: -122.29, category: "Countryside", propertyType: "House", placeType: "Entire farmhouse", price: 455 },
  { title: "tiny house, tiny farm", city: "Sonoma", country: "California", lat: 38.29, lng: -122.46, category: "Farms", propertyType: "Guesthouse", placeType: "Entire tiny home", price: 135 },
  { title: "Upside-Down Cliff House", city: "Ladakh", country: "India", lat: 34.15, lng: 77.58, category: "OMG!", propertyType: "House", placeType: "Entire home", price: 350, rareFind: true },
  { title: "Floating Bubble Room", city: "Phuket", country: "Thailand", lat: 7.88, lng: 98.39, category: "OMG!", propertyType: "Hotel", placeType: "Private room", price: 275 },
  { title: "Private Island Bungalow", city: "Havelock Island", country: "India", lat: 11.97, lng: 92.99, category: "Islands", propertyType: "House", placeType: "Entire bungalow", price: 310 },
  { title: "Overwater Villa in the Lagoon", city: "Maldives", country: "Maldives", lat: 3.2, lng: 73.22, category: "Islands", propertyType: "Hotel", placeType: "Entire villa", price: 890, oldPrice: 990 },
  { title: "Rainforest Canopy Treehouse", city: "Wayanad", country: "India", lat: 11.68, lng: 76.13, category: "Treehouses", propertyType: "Guesthouse", placeType: "Entire treehouse", price: 120 },
  { title: "Oak Treehouse with Rope Bridge", city: "Atlanta", country: "Georgia", lat: 33.75, lng: -84.39, category: "Treehouses", propertyType: "Guesthouse", placeType: "Entire treehouse", price: 240 },
  { title: "Glamping Tent by the River", city: "Kasol", country: "India", lat: 32.01, lng: 77.31, category: "Camping", propertyType: "Guesthouse", placeType: "Entire tent", price: 45 },
  { title: "Safari Tent in Yosemite", city: "Yosemite", country: "California", lat: 37.86, lng: -119.54, category: "Camping", propertyType: "Guesthouse", placeType: "Entire tent", price: 160 },
  { title: "Ski-in Ski-out Chalet", city: "Gulmarg", country: "India", lat: 34.05, lng: 74.38, category: "Skiing", propertyType: "House", placeType: "Entire chalet", price: 210 },
  { title: "Alpine Lodge with Sauna", city: "Zermatt", country: "Switzerland", lat: 46.02, lng: 7.75, category: "Skiing", propertyType: "House", placeType: "Entire lodge", price: 720 },
  { title: "Arctic Igloo Under the Aurora", city: "Rovaniemi", country: "Finland", lat: 66.5, lng: 25.73, category: "Arctic", propertyType: "Hotel", placeType: "Private igloo", price: 540, rareFind: true },
  { title: "Fjord Cabin in Lofoten", city: "Lofoten", country: "Norway", lat: 68.23, lng: 14.56, category: "Arctic", propertyType: "House", placeType: "Entire cabin", price: 330 },
  { title: "Desert Camp under the Dunes", city: "Jaisalmer", country: "India", lat: 26.91, lng: 70.92, category: "Desert", propertyType: "Guesthouse", placeType: "Entire tent", price: 70 },
  { title: "Modern Desert Retreat with Pool", city: "Palm Springs", country: "California", lat: 33.83, lng: -116.55, category: "Desert", propertyType: "House", placeType: "Entire home", price: 610 },
  { title: "Hilltop Mansion with Infinity Pool", city: "Beverly Hills", country: "California", lat: 34.07, lng: -118.4, category: "Mansions", propertyType: "House", placeType: "Entire mansion", price: 2400 },
  { title: "Colonial Bungalow Estate", city: "Ooty", country: "India", lat: 11.41, lng: 76.7, category: "Mansions", propertyType: "House", placeType: "Entire estate", price: 380 },
  { title: "Classic Sailboat in the Marina", city: "Sausalito", country: "California", lat: 37.86, lng: -122.49, category: "Boats", propertyType: "Guesthouse", placeType: "Entire boat", price: 190 },
  { title: "Canal Houseboat", city: "Amsterdam", country: "Netherlands", lat: 52.37, lng: 4.9, category: "Boats", propertyType: "Guesthouse", placeType: "Entire houseboat", price: 260 },
  { title: "Organic Farm Stay with Cows", city: "Coorg", country: "India", lat: 12.34, lng: 75.81, category: "Farms", propertyType: "House", placeType: "Farm stay", price: 85 },
  { title: "Tuscan Vineyard Villa", city: "Chianti", country: "Italy", lat: 43.47, lng: 11.25, category: "Vineyards", propertyType: "House", placeType: "Entire villa", price: 640 },
  { title: "Winery Cottage in Nashik", city: "Nashik", country: "India", lat: 20.0, lng: 73.79, category: "Vineyards", propertyType: "House", placeType: "Entire cottage", price: 110 },
  { title: "Golf Course Villa on the 18th", city: "Pebble Beach", country: "California", lat: 36.57, lng: -121.95, category: "Golfing", propertyType: "House", placeType: "Entire villa", price: 1150 },
  { title: "Fairway Apartment", city: "St Andrews", country: "Scotland", lat: 56.34, lng: -2.8, category: "Golfing", propertyType: "Apartment", placeType: "Entire apartment", price: 290 },
];

const AMENITIES = [
  "Wifi", "Kitchen", "Free parking", "Pool", "Hot tub", "Air conditioning", "Washer",
  "Dedicated workspace", "TV", "Fireplace", "Lake access", "Beach access", "BBQ grill", "Smoke alarm",
];

const REVIEWS = [
  "We had a delightful stay! We loved soaking in the tub, hiking in the area, and wine tasting in Truckee.",
  "Beautiful place, exactly like the photos. The host was super responsive and helpful.",
  "One of the best stays we've ever booked. Spotless, cozy and the views are unreal.",
  "Great location and very peaceful. Would definitely come back again!",
  "The kitchen was fully stocked and the beds were so comfortable. Highly recommend.",
  "Check-in was seamless and the place had everything we needed for a family trip.",
  "Magical sunsets every evening. Perfect getaway from the city.",
];

const BEDS = ["1 queen bed", "1 king bed", "2 single beds", "1 double bed", "1 sofa bed", "1 crib"];

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

async function main() {
  await prisma.favorite.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.review.deleteMany();
  await prisma.sleepArea.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const hostNames = ["Hope", "Ravi", "Maria", "Kenji", "Aisha"];
  const hosts = await Promise.all(
    hostNames.map((name, i) =>
      prisma.user.create({
        data: {
          name,
          email: `${name.toLowerCase()}@host.test`,
          passwordHash,
          isSuperhost: i % 2 === 0,
          avatarUrl: `https://i.pravatar.cc/150?img=${i + 11}`,
        },
      }),
    ),
  );
  const guestNames = ["Hanna", "Arjun", "Lucas", "Priya", "Emma", "Noah"];
  const guests = await Promise.all(
    guestNames.map((name, i) =>
      prisma.user.create({
        data: {
          name,
          email: `${name.toLowerCase()}@guest.test`,
          passwordHash,
          avatarUrl: `https://i.pravatar.cc/150?img=${i + 31}`,
        },
      }),
    ),
  );
  const demo = await prisma.user.create({
    data: { name: "Demo User", email: "demo@staynest.test", passwordHash },
  });

  for (const [i, l] of LISTINGS.entries()) {
    const r = (n: number) => rand(i * 17 + n);
    const bedrooms = 1 + Math.floor(r(1) * 4);
    const beds = bedrooms + Math.floor(r(2) * 2);
    const sub = () => Math.round((4.6 + r(3 + Math.random()) * 0.4) * 10) / 10;
    const listing = await prisma.listing.create({
      data: {
        title: l.title,
        description: `Welcome to ${l.title} in ${l.city}. This ${l.placeType.toLowerCase()} is designed for slow mornings and long evenings — bright, airy rooms, thoughtful touches and easy access to everything ${l.city} has to offer. Perfect for couples, families and remote workers alike.`,
        placeType: l.placeType,
        propertyType: l.propertyType,
        category: l.category,
        city: l.city,
        country: l.country,
        lat: l.lat,
        lng: l.lng,
        pricePerNight: l.price,
        oldPrice: l.oldPrice,
        cleaningFee: Math.round(l.price * 0.15),
        serviceFee: Math.round(l.price * 0.12),
        maxGuests: beds * 2,
        bedrooms,
        beds,
        baths: Math.max(1, bedrooms - 1),
        amenities: AMENITIES.filter((_, k) => r(10 + k) > 0.4).join(","),
        rareFind: l.rareFind ?? false,
        instantBook: r(4) > 0.3,
        cleanliness: sub(),
        accuracy: sub(),
        communication: sub(),
        location: sub(),
        checkIn: sub(),
        value: sub(),
        hostId: hosts[i % hosts.length].id,
        images: {
          create: Array.from({ length: 5 }, (_, k) => ({
            url: u(PHOTOS[(i * 3 + k) % PHOTOS.length]),
            position: k,
          })),
        },
        sleepAreas: {
          create: Array.from({ length: bedrooms }, (_, k) => ({
            name: `Bedroom ${k + 1}`,
            beds: BEDS[Math.floor(r(20 + k) * BEDS.length)],
            position: k,
          })),
        },
      },
    });

    const reviewCount = 3 + Math.floor(r(5) * 5);
    for (let k = 0; k < reviewCount; k++) {
      await prisma.review.create({
        data: {
          rating: r(30 + k) > 0.2 ? 5 : 4,
          comment: REVIEWS[(i + k) % REVIEWS.length],
          listingId: listing.id,
          userId: guests[(i + k) % guests.length].id,
          createdAt: new Date(2025, Math.floor(r(40 + k) * 12), 1 + Math.floor(r(50 + k) * 27)),
        },
      });
    }
  }

  // The demo user starts with trips, a wishlist and one home of their own.
  const byTitle = (title: string) => prisma.listing.findFirstOrThrow({ where: { title } });
  const today = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  const trips = [
    { title: "Lakefront A-Frame with Dock", startsIn: 21, nights: 5, code: "DEMOTRIP22" },
    { title: "Pink City Courtyard Home", startsIn: 60, nights: 3, code: "DEMOTRIP33" },
    { title: "Himalayan Wooden Cottage", startsIn: -45, nights: 4, code: "DEMOTRIP44" },
  ];
  for (const { title, startsIn, nights, code } of trips) {
    const listing = await byTitle(title);
    await prisma.reservation.create({
      data: {
        code,
        listingId: listing.id,
        userId: demo.id,
        checkIn: new Date(today + startsIn * 86_400_000),
        checkOut: new Date(today + (startsIn + nights) * 86_400_000),
        guests: 2,
        nights,
        total: priceBreakdown(listing, nights).total,
      },
    });
  }
  for (const title of ["Whitewashed Cave House", "Redwood Treehouse Hideaway", "Private Island Bungalow"]) {
    await prisma.favorite.create({ data: { userId: demo.id, listingId: (await byTitle(title)).id } });
  }
  await prisma.listing.update({
    where: { id: (await byTitle("Winery Cottage in Nashik")).id },
    data: { hostId: demo.id },
  });

  console.log(`Seeded ${LISTINGS.length} listings. Login: demo@staynest.test / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
