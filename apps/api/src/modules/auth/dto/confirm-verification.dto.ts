import { IsIn, IsString, Length } from 'class-validator';

export class ConfirmVerificationDto {
  @IsIn(['email', 'phone'])
  channel!: 'email' | 'phone';

  @IsString()
  @Length(6, 6)
  code!: string;
}
