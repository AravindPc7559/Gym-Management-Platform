import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccessRepository } from '../repository/access.repository.js';
import { AccessService } from './access.service.js';

describe('AccessService', () => {
  let service: AccessService;
  const accessRepository = {
    findMembership: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AccessService,
        { provide: AccessRepository, useValue: accessRepository },
      ],
    }).compile();
    service = module.get(AccessService);
  });

  const membership = {
    id: 'mem-1',
    userId: 'user-1',
    organisationId: 'org-1',
    role: 'gym_admin' as const,
    status: 'active' as const,
    homeBranchId: null,
    organisation: {
      id: 'org-1',
      status: 'active' as const,
      branches: [{ id: 'branch-1' }, { id: 'branch-2' }],
    },
    assignments: [{ branchId: 'branch-1' }],
  };

  it('resolves assigned branches for an admin', async () => {
    accessRepository.findMembership.mockResolvedValue(membership);

    await expect(
      service.resolve({
        userId: 'user-1',
        isPlatformSuperAdmin: false,
        organisationId: 'org-1',
        branchId: 'branch-1',
        requireBranch: true,
      }),
    ).resolves.toMatchObject({
      role: 'gym_admin',
      allowedBranchIds: ['branch-1'],
      branchId: 'branch-1',
    });
  });

  it('gives owners every branch in the organisation', async () => {
    accessRepository.findMembership.mockResolvedValue({
      ...membership,
      role: 'gym_owner',
      assignments: [],
    });

    const result = await service.resolve({
      userId: 'user-1',
      isPlatformSuperAdmin: false,
      organisationId: 'org-1',
      branchId: null,
      requireBranch: false,
    });

    expect(result.allowedBranchIds).toEqual(['branch-1', 'branch-2']);
  });

  it('denies another organisation even when the id is known', async () => {
    accessRepository.findMembership.mockResolvedValue(null);

    await expect(
      service.resolve({
        userId: 'user-1',
        isPlatformSuperAdmin: false,
        organisationId: 'org-b',
        branchId: null,
        requireBranch: false,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('denies a branch the caller is not assigned to', async () => {
    accessRepository.findMembership.mockResolvedValue(membership);

    await expect(
      service.resolve({
        userId: 'user-1',
        isPlatformSuperAdmin: false,
        organisationId: 'org-1',
        branchId: 'branch-2',
        requireBranch: false,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
