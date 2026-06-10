import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import * as bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@rental.com" },
    update: {},
    create: {
      email: "admin@rental.com",
      password: hashedPassword,
      name: "Admin Rental",
      role: "ADMIN",
      phone: "08123456789",
    },
  });
  console.log("Admin:", admin.email);

  const operator = await prisma.user.upsert({
    where: { email: "operator@rental.com" },
    update: {},
    create: {
      email: "operator@rental.com",
      password: hashedPassword,
      name: "Operator Rental",
      role: "OPERATOR",
      phone: "08198765432",
    },
  });
  console.log("Operator:", operator.email);

  const categories = [
    { id: "cat-mobil", name: "Mobil" },
    { id: "cat-motor", name: "Motor" },
    { id: "cat-alat", name: "Alat Bangunan" },
    { id: "cat-elektronik", name: "Elektronik" },
  ];
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: cat,
    });
  }
  console.log("Categories created");

  const items = [
    { id: "item-avanza", name: "Toyota Avanza 2020", categoryId: "cat-mobil", brand: "Toyota", model: "Avanza", year: 2020, plateNumber: "B 1234 ABC", dailyRate: 350000, deposit: 500000, status: "AVAILABLE" },
    { id: "item-innova", name: "Toyota Innova 2022", categoryId: "cat-mobil", brand: "Toyota", model: "Innova", year: 2022, plateNumber: "B 5678 DEF", dailyRate: 500000, deposit: 1000000, status: "AVAILABLE" },
    { id: "item-brio", name: "Honda Brio 2021", categoryId: "cat-mobil", brand: "Honda", model: "Brio", year: 2021, plateNumber: "B 9012 GHI", dailyRate: 250000, deposit: 300000, status: "AVAILABLE" },
    { id: "item-vario", name: "Honda Vario 160", categoryId: "cat-motor", brand: "Honda", model: "Vario 160", year: 2023, plateNumber: "B 3456 JKL", dailyRate: 70000, deposit: 200000, status: "AVAILABLE" },
    { id: "item-nmax", name: "Yamaha NMAX 155", categoryId: "cat-motor", brand: "Yamaha", model: "NMAX 155", year: 2023, plateNumber: "B 7890 MNO", dailyRate: 80000, deposit: 200000, status: "AVAILABLE" },
    { id: "item-beat", name: "Honda Beat Street", categoryId: "cat-motor", brand: "Honda", model: "Beat Street", year: 2022, plateNumber: "B 1112 PQR", dailyRate: 50000, deposit: 150000, status: "MAINTENANCE" },
    { id: "item-molen", name: "Molen Beton 350L", categoryId: "cat-alat", brand: "Tiger", model: "TG-350", dailyRate: 150000, deposit: 300000, status: "AVAILABLE" },
    { id: "item-stamper", name: "Stamper Kuda 4HP", categoryId: "cat-alat", brand: "Mikasa", model: "MT-55H", dailyRate: 100000, deposit: 200000, status: "AVAILABLE" },
    { id: "item-projector", name: "Proyektor Epson EB-X41", categoryId: "cat-elektronik", brand: "Epson", model: "EB-X41", dailyRate: 75000, deposit: 500000, status: "AVAILABLE" },
    { id: "item-sound", name: "Sound System Aktif 15\"", categoryId: "cat-elektronik", brand: "Soundking", model: "KS-15A", dailyRate: 200000, deposit: 500000, status: "AVAILABLE" },
  ];
  for (const item of items) {
    await prisma.item.upsert({
      where: { id: item.id },
      update: {},
      create: item,
    });
  }
  console.log("Items created:", items.length);

  const customers = [
    { name: "Budi Santoso", phone: "085611223344", address: "Jl. Merdeka No. 10, Jakarta" },
    { name: "Siti Rahmawati", phone: "087722334455", address: "Jl. Sudirman No. 25, Jakarta" },
    { name: "Ahmad Fauzi", phone: "081233445566", address: "Jl. Thamrin No. 5, Jakarta" },
  ];
  for (const c of customers) {
    await prisma.customer.create({ data: c });
  }
  console.log("Customers created:", customers.length);

  console.log("Seed complete!");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
