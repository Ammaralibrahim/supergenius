import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '@/services/auth.service';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

vi.mock('@/lib/db/mongoose', () => ({
  connectToDatabase: vi.fn().mockResolvedValue(true),
}));

vi.mock('@/models/User', () => ({
  User: {
    findOne: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    countDocuments: vi.fn(),
  },
}));

vi.mock('@/models/AuditLog', () => ({
  AuditLog: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Test User',
        email: 'test@example.com',
        username: 'testuser',
        password: await bcrypt.hash('Password123', 12),
        role: 'employee',
        isActive: true,
        save: vi.fn().mockResolvedValue(true),
        department: undefined,
      };

      (User.findOne as any).mockResolvedValue(mockUser);

      const result = await AuthService.login({
        username: 'testuser',
        password: 'Password123',
      });

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      (User.findOne as any).mockResolvedValue(null);

      await expect(
        AuthService.login({
          username: 'wronguser',
          password: 'WrongPassword123',
        })
      ).rejects.toThrow('اسم المستخدم أو كلمة المرور غير صحيحة');
    });

    it('should reject inactive user', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Inactive User',
        email: 'inactive@example.com',
        username: 'inactiveuser',
        password: await bcrypt.hash('Password123', 12),
        role: 'employee',
        isActive: false,
      };

      (User.findOne as any).mockResolvedValue(mockUser);

      await expect(
        AuthService.login({
          username: 'inactiveuser',
          password: 'Password123',
        })
      ).rejects.toThrow('هذا الحساب معطل');
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        password: await bcrypt.hash('OldPassword123', 12),
        save: vi.fn().mockResolvedValue(true),
      };

      (User.findById as any).mockResolvedValue(mockUser);

      await AuthService.changePassword(
        mockUser._id.toString(),
        'OldPassword123',
        'NewPassword123'
      );

      expect(mockUser.save).toHaveBeenCalled();
    });

    it('should reject incorrect current password', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        password: await bcrypt.hash('CorrectPassword123', 12),
      };

      (User.findById as any).mockResolvedValue(mockUser);

      await expect(
        AuthService.changePassword(
          mockUser._id.toString(),
          'WrongPassword123',
          'NewPassword123'
        )
      ).rejects.toThrow('كلمة المرور الحالية غير صحيحة');
    });
  });
});