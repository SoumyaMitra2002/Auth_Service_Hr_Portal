const { Controller, Inject } = require('@nestjs/common');
import { Body, Post, Req, UseGuards } from '@nestjs/common';
import { IAuthService } from './interface/auth.service.interface';
import { ApiTags } from '@nestjs/swagger';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
} from './dto/auth.dto';
import { AUTH_SERVICE } from '../../utils/contants';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('User')
@Controller('user')
export class AuthController {
  constructor(
    @Inject(AUTH_SERVICE)
    private readonly authService: IAuthService,
  ) {}

  @Post('/register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('/login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  changePassword(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }

  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }
}
