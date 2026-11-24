/** Porta de hash de senha: o caso de uso não sabe qual algoritmo está por trás. */
export abstract class PasswordHasher {
  abstract hash(plain: string): Promise<string>;
  abstract verify(plain: string, hashed: string): Promise<boolean>;
}
