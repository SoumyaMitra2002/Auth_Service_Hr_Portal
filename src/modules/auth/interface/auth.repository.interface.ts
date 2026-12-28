import { User } from '../../users/entities/user.entity';
import { ChangePasswordDto, ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto } from '../dto/auth.dto';

export interface IAuthRepository {
  register(dto: RegisterDto): Promise<User>;
  logic(dto: LoginDto): Promise<{
    access_token: string;
    user: { id: string; name: string; email: string; role?: string };
  }>;
  changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }>

  forgotPassword(dto: ForgotPasswordDto): Promise<string>
  resetPassword(dto: ResetPasswordDto): Promise<boolean>
}
