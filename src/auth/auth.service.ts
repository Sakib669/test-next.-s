import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const email = registerDto.email.toLowerCase().trim();
    const password = await bcrypt.hash(registerDto.password, 12);

    try {
      const user = await this.prismaService.user.create({
        data: { email, password },
        select: { id: true, email: true, createdAt: true, updatedAt: true },
      });

      return { user, accessToken: this.createToken(user.id, user.email) };
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException('Email is already registered');
      }

      throw new InternalServerErrorException('Unable to register user');
    }
  }

  async login(loginDto: LoginDto) {
    const email = loginDto.email.toLowerCase().trim();
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(loginDto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      user: { id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt },
      accessToken: this.createToken(user.id, user.email),
    };
  }

  async getProfile(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, createdAt: true, updatedAt: true },
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return user;
  }

  private createToken(userId: string, email: string) {
    return this.jwtService.sign({ sub: userId, email });
  }

  private isPrismaError(error: unknown, code: string) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === code
    );
  }
}
