import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Busca um usuário ativo pelo e-mail ou cria caso não exista.
 * @param {{ name: string, email: string, password: string, role: string }} data
 */
async function ensureUser(data) {
  const existing = await prisma.user.findFirst({
    where: { email: data.email, deletedAt: null },
  });

  if (existing) {
    return existing;
  }

  return prisma.user.create({ data });
}

/**
 * Busca um evento ativo pelo título ou cria caso não exista.
 * @param {{ title: string, description: string, date: Date, location: string, maxVolunteers: number }} data
 */
async function ensureEvent(data) {
  const existing = await prisma.event.findFirst({
    where: { title: data.title, deletedAt: null },
  });

  if (existing) {
    return existing;
  }

  return prisma.event.create({ data });
}

/**
 * Busca um voluntário ativo pelo e-mail ou cria caso não exista.
 * @param {{ name: string, email: string, phone: string }} data
 */
async function ensureVolunteer(data) {
  const existing = await prisma.volunteer.findFirst({
    where: { email: data.email, deletedAt: null },
  });

  if (existing) {
    return existing;
  }

  return prisma.volunteer.create({ data });
}

async function main() {
  console.log("Iniciando seed do banco de dados...");

  const defaultPasswordHash = await bcrypt.hash("123456", 10);

  // 1. Usuários fictícios (Requisito: admin@ifrs.edu.br / 123456)
  await ensureUser({
    name: "Administrador IFRS",
    email: "admin@ifrs.edu.br",
    password: defaultPasswordHash,
    role: "ADMIN",
  });

  await ensureUser({
    name: "Coordenador de Extensão",
    email: "coordenador@ifrs.edu.br",
    password: defaultPasswordHash,
    role: "USER",
  });

  // 2. Eventos sociais do IFRS
  const bloodDonation = await ensureEvent({
    title: "Campanha de Doação de Sangue IFRS",
    description:
      "Ação em parceria com o Hemocentro regional para coleta e cadastro de doadores de medula.",
    date: new Date("2027-03-15T09:00:00.000Z"),
    location: "Ginásio de Esportes - Campus IFRS",
    maxVolunteers: 30,
  });

  const foodDrive = await ensureEvent({
    title: "Arrecadação de Alimentos Solidária",
    description:
      "Triagem e montagem de cestas básicas destinadas a famílias em situação de vulnerabilidade.",
    date: new Date("2027-04-10T13:30:00.000Z"),
    location: "Saguão do Bloco A - Campus IFRS",
    maxVolunteers: 15,
  });

  const ecoCleanup = await ensureEvent({
    title: "Mutirão Ambiental na Trilha Ecológica",
    description:
      "Limpeza, revitalização de placas e plantio de mudas nativas no entorno do campus.",
    date: new Date("2027-03-22T08:30:00.000Z"),
    location: "Área Verde / Estufa do Campus",
    maxVolunteers: 2,
  });

  // 3. Voluntários fictícios
  const ana = await ensureVolunteer({
    name: "Ana Clara Souza",
    email: "ana.souza@aluno.ifrs.edu.br",
    phone: "(54) 99111-2233",
  });

  const bruno = await ensureVolunteer({
    name: "Bruno Martins",
    email: "bruno.martins@aluno.ifrs.edu.br",
    phone: "(54) 99222-3344",
  });

  const carla = await ensureVolunteer({
    name: "Carla Mendes",
    email: "carla.mendes@aluno.ifrs.edu.br",
    phone: "(54) 99333-4455",
  });

  const diego = await ensureVolunteer({
    name: "Diego Ferreira",
    email: "diego.ferreira@aluno.ifrs.edu.br",
    phone: "(54) 99444-5566",
  });

  const eduarda = await ensureVolunteer({
    name: "Eduarda Lima",
    email: "eduarda.lima@aluno.ifrs.edu.br",
    phone: "(54) 99555-6677",
  });

  // 4. Vínculos N:N (event_volunteers)
  // Ana participa de 2 eventos; Mutirão Ambiental inicia lotado (2/2)
  await prisma.eventVolunteer.createMany({
    data: [
      { eventId: bloodDonation.id, volunteerId: ana.id },
      { eventId: foodDrive.id, volunteerId: ana.id },
      { eventId: bloodDonation.id, volunteerId: bruno.id },
      { eventId: foodDrive.id, volunteerId: carla.id },
      { eventId: ecoCleanup.id, volunteerId: diego.id },
      { eventId: ecoCleanup.id, volunteerId: eduarda.id },
    ],
    skipDuplicates: true,
  });

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
