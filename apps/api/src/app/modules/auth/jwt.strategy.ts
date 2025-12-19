
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super_secret_jwt_key_123',
    });
  }

  async validate(payload: any) {
    // This payload is the decoded JWT
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
        return null;
    }
    const { passwordHash, ...result } = user;
    return result;
  }
}
