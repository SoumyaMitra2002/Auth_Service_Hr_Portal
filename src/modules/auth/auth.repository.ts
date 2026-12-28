import { User } from '../users/entities/user.entity';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { IAuthRepository } from './interface/auth.repository.interface';
import * as bcrypt from 'bcrypt';
import { Role } from '../roles/entities/role.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EntityManager } from '@mikro-orm/postgresql';
import * as crypto from 'crypto';
import { MailerService } from '../email/email.service';

@Injectable()
export class AuthRepository implements IAuthRepository {
  constructor(
    private readonly em: EntityManager,
    private readonly jwt: JwtService,
    private readonly mailService: MailerService,
  ) {}
  async register(dto: RegisterDto): Promise<User> {
    const existing = await this.em.findOne(User, {
      email: dto.email,
    });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }
    const defaultRole = await this.em.findOne(Role, { role_code: 'USER' });

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.em.create(User, {
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: defaultRole,
      created_by: '00000000-0000-0000-0000-000000000000', // System UUID for self-registration
      is_active: true,
      is_deleted: false,
      created_at: new Date(),
      updated_at: new Date(),
    });

    this.em.persist(user);
    await this.em.flush();
    return user;
  }

  async logic(dto: LoginDto): Promise<{
    access_token: string;
    user: { id: string; name: string; email: string; role?: string };
  }> {
    const user = await this.em.findOne(User, {
      email: dto.email,
      is_active: true,
      is_deleted: false,
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const isMatch = bcrypt.compare(dto.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role?.role_code ?? undefined,
    };

    return {
      access_token: this.jwt.sign(payload),
      user: {
        email: user.email,
        id: user.email,
        name: user.name,
        role: user.role?.role_code ?? undefined,
      },
    };
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.em.findOne(User, {
      id: userId,
      is_active: true,
      is_deleted: false,
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isMatch = await bcrypt.compare(dto.currentPassword, user.password);

    if (!isMatch) {
      throw new BadRequestException('Current password is wrong');
    }

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.updated_at = new Date();

    this.em.persist(user);
    await this.em.flush();
    return { message: 'Password has been changed successfully' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<string> {
    const user = await this.em.findOne(User, {
      email: dto.email,
      is_deleted: false,
    });
    if (!user) {
      return 'If email is persent then a reset link has been send';
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    user.reset_token = hashedToken;
    user.reset_token_expires_at = new Date(Date.now() + 15 * 60 * 1000);

    this.em.persist(user);
    await this.em.flush();

    const email = await this.mailService.verifyConnection();
    console.log(email, 'email');

    await this.mailService.sendMail({
      to: user.email,
      subject: 'Password Reset',
      html: `<p>Click here to reset your password: <a href="${hashedToken}">${hashedToken}</a></p>`,
    });

    return 'Link has been send to the mail successfully';
  }

  async resetPassword(dto: ResetPasswordDto): Promise<boolean> {
    const hashedToken = crypto
      .createHash('sha256')
      .update(dto.token)
      .digest('hex');
    const user = await this.em.findOne(User, {
      reset_token: hashedToken,
      is_active: true,
      is_deleted: false,
    });
    if (!user) {
      throw new BadRequestException('Expired or invalid reset token');
    }

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.updated_at = new Date();
    user.reset_token = null;
    user.reset_token_expires_at = null;

    this.em.persist(user);
    await this.em.flush();

    return true;
  }
}
