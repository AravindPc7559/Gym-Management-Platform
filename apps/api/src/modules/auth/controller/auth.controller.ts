import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { SkipTenant } from '../../../common/access/decorators/skip-tenant.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { AUTH_THROTTLE } from '../constants/auth.constants.js';
import {
  ConfirmVerificationDto,
  ForgotPasswordDto,
  LoginDto,
  LogoutDto,
  RefreshDto,
  RequestVerificationDto,
  ResetPasswordDto,
  SignupDto,
} from '../dto/index.js';
import { AuthService } from '../service/auth.service.js';
import type { JwtAccessPayload } from '../types/auth.types.js';

@SkipTenant()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle(AUTH_THROTTLE.signup)
  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto);
  }

  @Public()
  @Throttle(AUTH_THROTTLE.login)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  logout(@Body() dto: LogoutDto) {
    return this.auth.logout(dto.refreshToken);
  }

  @Public()
  @Throttle(AUTH_THROTTLE.refresh)
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Public()
  @Throttle(AUTH_THROTTLE.forgotPassword)
  @HttpCode(HttpStatus.OK)
  @Post('password/forgot')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto);
  }

  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('password/reset')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('verify/request')
  requestVerification(
    @CurrentUser() user: JwtAccessPayload,
    @Body() dto: RequestVerificationDto,
  ) {
    return this.auth.requestVerification(user.sub, dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('verify/confirm')
  confirmVerification(
    @CurrentUser() user: JwtAccessPayload,
    @Body() dto: ConfirmVerificationDto,
  ) {
    return this.auth.confirmVerification(user.sub, dto);
  }

  @Get('me')
  me(@CurrentUser() user: JwtAccessPayload) {
    return this.auth.getSession(user.sub);
  }
}
