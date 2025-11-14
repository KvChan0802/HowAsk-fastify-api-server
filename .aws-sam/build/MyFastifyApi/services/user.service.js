// src/services/user.service.ts
import { prisma } from '../config/database';
import * as userRepo from '../repositories/user.repository.js';
import { hashPassword } from '../utils/hash.js';
export async function registerUser(data) {
    // 檢查 email 是否已存在
    const exists = await userRepo.emailExists(prisma, data.email);
    if (exists) {
        throw new Error('Email already exists');
    }
    // 雜湊密碼
    const passwordHash = await hashPassword(data.password);
    // 創建用戶
    return await userRepo.createUser(prisma, {
        name: data.name,
        email: data.email,
        passwordHash,
    });
}
export async function getUserById(id) {
    const user = await userRepo.findUserById(prisma, id);
    if (!user) {
        throw new Error('User not found');
    }
    return user;
}
export async function getUserByEmail(email) {
    const user = await userRepo.findUserByEmail(prisma, email);
    if (!user) {
        throw new Error('User not found');
    }
    return user;
}
export async function getAllUsers(limit = 10, offset = 0) {
    return await userRepo.getAllUsers(prisma, limit, offset);
}
