import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { DatabaseService } from 'src/common/database/database.service';

@Injectable()
export class UserService {
  constructor(private readonly databaseService: DatabaseService) {}

  async createUser(createUserDto: Prisma.UserCreateInput) {
    return this.databaseService.user.create({ data: createUserDto });
  }

  async findUserByEmail(email: string) {
    return this.databaseService.user.findUnique({ where: { email } });
  }

  async updateUser(userId: string, updateUserDto: any) {
    return await this.databaseService.user.update({
      where: { id: userId },
      // TODO: Fix the type of updateUserDto to match Prisma.UserUpdateInput
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: updateUserDto,
    });
  }
}
