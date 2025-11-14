// src/repositories/user.repository.ts
import { PrismaClient, User } from '@prisma/client';

type UserWithRelations = User;

// 函數式寫法：直接使用 Prisma Client
export async function findUserById(
  prisma: PrismaClient,
  id: string
): Promise<UserWithRelations | null> {
  return await prisma.user.findUnique({
    where: { id },
    // 如果需要關聯資料，可以加上
    // include: { posts: true, followers: true }
  });
}

export async function findUserByEmail(
  prisma: PrismaClient,
  email: string
): Promise<UserWithRelations | null> {
  return await prisma.user.findUnique({
    where: { email },
  });
}

export async function createUser(
  prisma: PrismaClient,
  userData: {
    name: string;
    email: string;
    passwordHash: string;
  }
): Promise<UserWithRelations> {
  return await prisma.user.create({
    data: {
      name: userData.name,
      email: userData.email,
      passwordHash: userData.passwordHash,
    },
  });
}

export async function getAllUsers(
  prisma: PrismaClient,
  limit: number = 10,
  offset: number = 0
): Promise<Omit<UserWithRelations, 'passwordHash'>[]> {
  return await prisma.user.findMany({
    take: limit,
    skip: offset,
    orderBy: {
      createdAt: 'desc',
    },
    // 不返回密碼雜湊
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateUser(
  prisma: PrismaClient,
  id: string,
  userData: {
    name?: string;
    email?: string;
  }
): Promise<UserWithRelations> {
  return await prisma.user.update({
    where: { id },
    data: {
      ...(userData.name && { name: userData.name }),
      ...(userData.email && { email: userData.email }),
    },
  });
}

export async function deleteUser(
  prisma: PrismaClient,
  id: string
): Promise<UserWithRelations> {
  return await prisma.user.delete({
    where: { id },
  });
}

// 檢查 email 是否已存在
export async function emailExists(
  prisma: PrismaClient,
  email: string
): Promise<boolean> {
  const count = await prisma.user.count({
    where: { email },
  });
  return count > 0;
}