import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';

@Injectable()
export class AccessRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMembership(userId: string, organisationId: string) {
    return this.prisma.organisationMembership.findUnique({
      where: {
        userId_organisationId: { userId, organisationId },
      },
      include: {
        organisation: {
          select: {
            id: true,
            status: true,
            branches: { select: { id: true } },
          },
        },
        assignments: { select: { branchId: true } },
      },
    });
  }
}
