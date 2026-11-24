export interface Client {
  readonly id: number;
  status: boolean;
  full_name: string;
  display_name: string;
  email: string;
  /** Hash da senha; nunca sai da camada de aplicação. */
  password: string;
  created_at: Date;
}
