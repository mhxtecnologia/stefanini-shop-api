import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterClientDto {
  @ApiProperty({ example: 'Ana Souza' })
  @IsString()
  @Length(2, 120)
  full_name: string;

  @ApiProperty({ example: 'Ana' })
  @IsString()
  @Length(2, 40)
  display_name: string;

  @ApiProperty({ example: 'ana@example.com' })
  @Transform(normalizeEmail)
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'a-strong-password', minLength: 8 })
  @IsString()
  @MinLength(8)
  // Limite superior evita custo alto de hash com senhas gigantes (DoS).
  @MaxLength(128)
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'demo@solidshop.dev' })
  @Transform(normalizeEmail)
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'demo12345' })
  @IsString()
  @MaxLength(128)
  password: string;
}

export class AccessTokenDto {
  @ApiProperty()
  access_token: string;

  @ApiProperty({ example: 'Bearer' })
  token_type: 'Bearer';
}

export class ClientProfileDto {
  @ApiProperty() id: number;
  @ApiProperty() full_name: string;
  @ApiProperty() display_name: string;
  @ApiProperty() email: string;
}
