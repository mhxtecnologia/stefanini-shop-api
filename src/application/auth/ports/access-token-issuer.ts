export interface AccessTokenClaims {
  sub: number;
  email: string;
}

/** Porta de emissão de token: hoje JWT, amanhã qualquer outro formato. */
export abstract class AccessTokenIssuer {
  abstract issue(claims: AccessTokenClaims): Promise<string>;
}
