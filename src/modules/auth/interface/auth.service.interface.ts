import { ChangePasswordDto, ForgotPasswordDto, LoginDto, RegisterDto } from '../dto/auth.dto';

export interface IAuthService {
  register(dto: RegisterDto): Promise<{ message: string; userId: string }>;
  login(dto: LoginDto): Promise<{
    access_token: string;
    user: { id: string; name: string; email: string; role?: string };
  }>;
  changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }>;
  forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }>;
}
