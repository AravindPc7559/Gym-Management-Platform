import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: 'seed@gym.local' },
    update: {},
    create: {
      email: 'seed@gym.local',
      phone: '+919000000001',
      name: 'Seed User',
    },
  });

  const ironTemple = await prisma.organisation.upsert({
    where: { slug: 'iron-temple' },
    update: {},
    create: {
      legalName: 'Iron Temple Fitness LLP',
      displayName: 'Iron Temple',
      slug: 'iron-temple',
      city: 'Bengaluru',
      state: 'KA',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
    },
  });

  const peakFit = await prisma.organisation.upsert({
    where: { slug: 'peak-fit' },
    update: {},
    create: {
      legalName: 'Peak Fit Private Limited',
      displayName: 'Peak Fit',
      slug: 'peak-fit',
      city: 'Bengaluru',
      state: 'KA',
    },
  });

  const koramangala = await prisma.branch.upsert({
    where: {
      organisationId_slug: {
        organisationId: ironTemple.id,
        slug: 'koramangala',
      },
    },
    update: {},
    create: {
      organisationId: ironTemple.id,
      name: 'Koramangala',
      slug: 'koramangala',
      city: 'Bengaluru',
    },
  });

  const whitefield = await prisma.branch.upsert({
    where: {
      organisationId_slug: {
        organisationId: peakFit.id,
        slug: 'whitefield',
      },
    },
    update: {},
    create: {
      organisationId: peakFit.id,
      name: 'Whitefield',
      slug: 'whitefield',
      city: 'Bengaluru',
    },
  });

  const ownerMembership = await prisma.organisationMembership.upsert({
    where: {
      userId_organisationId: {
        userId: user.id,
        organisationId: ironTemple.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      organisationId: ironTemple.id,
      role: 'gym_owner',
      homeBranchId: koramangala.id,
    },
  });

  const trainerMembership = await prisma.organisationMembership.upsert({
    where: {
      userId_organisationId: {
        userId: user.id,
        organisationId: peakFit.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      organisationId: peakFit.id,
      role: 'trainer',
    },
  });

  await prisma.branchAssignment.upsert({
    where: {
      organisationMembershipId_branchId: {
        organisationMembershipId: trainerMembership.id,
        branchId: whitefield.id,
      },
    },
    update: {},
    create: {
      organisationMembershipId: trainerMembership.id,
      branchId: whitefield.id,
    },
  });

  console.log(
    `Seeded user ${user.id} as owner of ${ironTemple.slug} (${ownerMembership.role}) and trainer at ${peakFit.slug}.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
