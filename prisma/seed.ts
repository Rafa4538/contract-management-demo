// Seed - Contract Management System Demo
// Todos los datos son FICTICIOS para fines demostrativos

// 2026-05-19: Seed con Prisma v7 usando adaptador MariaDB
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { ContractType, ContractStatus } from "../generated/prisma/client";
import "dotenv/config";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL!;
const url = new URL(connectionString);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: parseInt(url.port || "3306"),
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  connectionLimit: 2,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Iniciando seed con datos ficticios...");

  // Roles
  const roles = await Promise.all([
    prisma.role.upsert({ where: { name: "admin" }, update: {}, create: { name: "admin", label: "Administrador" } }),
    prisma.role.upsert({ where: { name: "psic_kinder" }, update: {}, create: { name: "psic_kinder", label: "Psicología Kinder" } }),
    prisma.role.upsert({ where: { name: "psic_primaria" }, update: {}, create: { name: "psic_primaria", label: "Psicología Primaria" } }),
    prisma.role.upsert({ where: { name: "psic_secundaria" }, update: {}, create: { name: "psic_secundaria", label: "Psicología Secundaria" } }),
  ]);

  // Departments
  const depts = await Promise.all([
    prisma.department.upsert({ where: { name: "Kinder" }, update: {}, create: { name: "Kinder", description: "Nivel preescolar" } }),
    prisma.department.upsert({ where: { name: "Primaria" }, update: {}, create: { name: "Primaria", description: "Nivel primaria" } }),
    prisma.department.upsert({ where: { name: "Secundaria" }, update: {}, create: { name: "Secundaria", description: "Nivel secundaria" } }),
    prisma.department.upsert({ where: { name: "Administrativo" }, update: {}, create: { name: "Administrativo", description: "Área administrativa" } }),
    prisma.department.upsert({ where: { name: "Recursos Humanos" }, update: {}, create: { name: "Recursos Humanos", description: "Gestión de personal" } }),
  ]);

  const [dKinder, dPrimaria, dSecundaria, dAdmin, dRH] = depts;
  const [rAdmin, rPsicK, rPsicP, rPsicS] = roles;

  const pass = await bcrypt.hash("Demo1234!", 10);

  // Users
  await prisma.user.upsert({
    where: { email: "admin@demo.test" }, update: {},
    create: { name: "Carlos Administrador", email: "admin@demo.test", passwordHash: pass, roleId: rAdmin.id },
  });
  await prisma.user.upsert({
    where: { email: "psic.kinder@demo.test" }, update: {},
    create: { name: "Laura Ramírez Demo", email: "psic.kinder@demo.test", passwordHash: pass, roleId: rPsicK.id, departmentId: dKinder.id },
  });
  await prisma.user.upsert({
    where: { email: "psic.primaria@demo.test" }, update: {},
    create: { name: "Marco Gutiérrez Demo", email: "psic.primaria@demo.test", passwordHash: pass, roleId: rPsicP.id, departmentId: dPrimaria.id },
  });
  await prisma.user.upsert({
    where: { email: "psic.secundaria@demo.test" }, update: {},
    create: { name: "Patricia Flores Demo", email: "psic.secundaria@demo.test", passwordHash: pass, roleId: rPsicS.id, departmentId: dSecundaria.id },
  });

  // Employees ficticios
  const employeesData = [
    { firstName: "Ana", lastName: "Pérez Soto", curp: "PESA800101MDFRTNA1", rfc: "PESA800101AB1", email: "ana.perez@demo.test", position: "Docente", salary: 12500, hireDate: new Date("2021-09-01"), departmentId: dKinder.id },
    { firstName: "Luis", lastName: "Hernández Mora", curp: "HEML750215HDFRNSA2", rfc: "HEML750215CD2", email: "luis.hernandez@demo.test", position: "Docente", salary: 13000, hireDate: new Date("2020-08-15"), departmentId: dPrimaria.id },
    { firstName: "María", lastName: "González Ruiz", curp: "GORM900320MDFNZRA3", rfc: "GORM900320EF3", email: "maria.gonzalez@demo.test", position: "Docente", salary: 14000, hireDate: new Date("2019-06-01"), departmentId: dSecundaria.id },
    { firstName: "Jorge", lastName: "López Castro", curp: "LOCJ850510HDFPSA4", rfc: "LOCJ850510GH4", email: "jorge.lopez@demo.test", position: "Auxiliar Administrativo", salary: 9500, hireDate: new Date("2022-01-10"), departmentId: dAdmin.id },
    { firstName: "Rosa", lastName: "Martínez Villa", curp: "MAVR920715MDFRSOA5", rfc: "MAVR920715IJ5", email: "rosa.martinez@demo.test", position: "Coordinadora RH", salary: 18000, hireDate: new Date("2018-03-01"), departmentId: dRH.id },
    { firstName: "Pedro", lastName: "Sánchez Díaz", curp: "SADP781025HDFNCA6", rfc: "SADP781025KL6", email: "pedro.sanchez@demo.test", position: "Docente", salary: 11500, hireDate: new Date("2023-09-01"), departmentId: dKinder.id },
    { firstName: "Elena", lastName: "Ramírez Torres", curp: "RATE880630MDFMNA7", rfc: "RATE880630MN7", email: "elena.ramirez@demo.test", position: "Docente", salary: 12000, hireDate: new Date("2022-09-01"), departmentId: dPrimaria.id },
    { firstName: "Carlos", lastName: "Flores Medina", curp: "FOMC950801HDFLLA8", rfc: "FOMC950801OP8", email: "carlos.flores@demo.test", position: "Docente", salary: 13500, hireDate: new Date("2021-01-15"), departmentId: dSecundaria.id },
  ];

  for (const emp of employeesData) {
    await prisma.employee.upsert({
      where: { curp: emp.curp }, update: {},
      create: emp,
    });
  }

  const employees = await prisma.employee.findMany();

  // Contracts ficticios
  const contractsData = [
    { employeeId: employees[0].id, type: ContractType.INDEFINIDO, startDate: new Date("2021-09-01"), status: ContractStatus.ACTIVE, observations: "Contrato tipo indefinido demo." },
    { employeeId: employees[1].id, type: ContractType.INDEFINIDO, startDate: new Date("2020-08-15"), status: ContractStatus.ACTIVE, observations: "Contrato activo demo." },
    { employeeId: employees[2].id, type: ContractType.TEMPORAL, startDate: new Date("2025-09-01"), endDate: new Date("2026-06-30"), status: ContractStatus.ACTIVE, observations: "Ciclo escolar 2025-2026." },
    { employeeId: employees[3].id, type: ContractType.TEMPORAL, startDate: new Date("2024-01-10"), endDate: new Date("2025-01-09"), status: ContractStatus.EXPIRED, observations: "Contrato temporal vencido." },
    { employeeId: employees[4].id, type: ContractType.INDEFINIDO, startDate: new Date("2018-03-01"), status: ContractStatus.ACTIVE, observations: "Personal de RH." },
    { employeeId: employees[5].id, type: ContractType.POR_HORA, startDate: new Date("2023-09-01"), endDate: new Date("2024-06-30"), hoursPerWeek: 20, status: ContractStatus.EXPIRED, observations: "Contrato por hora ciclo anterior." },
    { employeeId: employees[6].id, type: ContractType.POR_HORA, startDate: new Date("2025-09-01"), endDate: new Date("2026-06-30"), hoursPerWeek: 25, status: ContractStatus.ACTIVE, observations: "Jornada reducida demo." },
    { employeeId: employees[7].id, type: ContractType.INDEFINIDO, startDate: new Date("2021-01-15"), status: ContractStatus.ACTIVE, observations: "Plaza definitiva demo." },
  ];

  for (const ct of contractsData) {
    const exists = await prisma.contract.findFirst({ where: { employeeId: ct.employeeId, type: ct.type, startDate: ct.startDate } });
    if (!exists) await prisma.contract.create({ data: ct });
  }

  console.log("✅ Seed completado exitosamente.");
  console.log("🔑 Credenciales demo:");
  console.log("   admin@demo.test          / Demo1234! (Administrador)");
  console.log("   psic.kinder@demo.test    / Demo1234! (Psicología Kinder)");
  console.log("   psic.primaria@demo.test  / Demo1234! (Psicología Primaria)");
  console.log("   psic.secundaria@demo.test/ Demo1234! (Psicología Secundaria)");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
