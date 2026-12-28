import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { Inject, Injectable } from '@nestjs/common';
import { IAuthRepository } from './interface/auth.repository.interface';
import { AUTH_REPOSITORY } from '../../utils/contants';
import { IAuthService } from './interface/auth.service.interface';

@Injectable()
export class AuthService implements IAuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepo: IAuthRepository,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ message: string; userId: string }> {
    const user = await this.authRepo.register(dto);
    return { message: 'User registered successfully', userId: user.id };
  }

  async login(dto: LoginDto): Promise<{
    access_token: string;
    user: { id: string; name: string; email: string; role?: string };
  }> {
    const loggedUser = await this.authRepo.logic(dto);
    return loggedUser;
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const msg = await this.authRepo.changePassword(userId, dto);
    return msg;
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const msg = await this.authRepo.forgotPassword(dto);
    return {
      message: msg,
    };
  }

  async resetPassword(dto:ResetPasswordDto):Promise<{message:string}>{
    const msg = await this.authRepo.resetPassword(dto);
    if(msg){
      return {
        message:"Password has been successfully changed"
      }
    }
    return {
      message:"Problem in updation"
    }
  }
}
