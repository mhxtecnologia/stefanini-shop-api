# Solid Shop API

[![CI](https://github.com/mhxtecnologia/solid-shop-api/actions/workflows/ci.yml/badge.svg)](https://github.com/mhxtecnologia/solid-shop-api/actions/workflows/ci.yml)

E-commerce backend (catalog, customer auth and shopping cart) built with **NestJS, TypeScript,
Prisma and PostgreSQL**, organized with **Clean Architecture** and the **SOLID** principles.
Frontend: [solid-shop-web](https://github.com/mhxtecnologia/solid-shop-web).

## Architecture

Dependencies point inwards: use cases know only abstract repositories and ports; Prisma, JWT
and scrypt live in `infra` and are bound in the Nest modules (dependency inversion).

```mermaid
flowchart LR
  subgraph infra [infra — frameworks & drivers]
    C[Controllers] --> G[JwtAuthGuard]
    R[Prisma repositories]
    H[ScryptPasswordHasher]
    T[JwtAccessTokenIssuer]
  end
  subgraph application [application — use cases]
    U[Login · Register · Cart · Products]
  end
  subgraph domain [domain — entities & contracts]
    E[Entities] --- A[Abstract repositories]
  end
  C --> U --> A
  R -. implements .-> A
  H -. implements .-> P[PasswordHasher port]
  T -. implements .-> Q[AccessTokenIssuer port]
  U --> P & Q
```

```
src/
  domain/        entities + abstract repositories (no framework code)
  application/   use cases, DTOs and ports (PasswordHasher, AccessTokenIssuer)
  infra/         controllers, Prisma repositories, auth guard, Nest modules
prisma/          schema, migrations and seed
```

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create a customer account |
| POST | `/api/auth/login` | — | Returns a JWT (HS256, 1h) |
| GET | `/api/products` | — | Active products |
| GET | `/api/products/:id` | — | Product details (404 when missing or inactive) |
| GET | `/api/cart` | Bearer | Current customer's cart (empty cart if none) |
| POST | `/api/cart/items` | Bearer | Add one unit of `product_id`, returns the updated cart |
| DELETE | `/api/cart/items/:productId` | Bearer | Remove a product, returns the updated cart |
| GET | `/health` | — | Liveness probe |

Interactive docs (Swagger) at `/docs`.

## Design decisions

- **Cart owner comes from the token**, never from the request body.
- **Money is summed in integer cents** to avoid floating point drift (`0.1 * 3 + 0.2`).
- **Upserts** for cart and cart items: two concurrent clicks never create duplicates
  (`client_id` and `(cart_id, product_id)` are unique).
- **Passwords hashed with scrypt** (OWASP parameters, random salt, self-describing format),
  constant-time comparison, and a dummy hash check so login timing does not reveal which
  emails exist.
- **Generic login error** for unknown email, wrong password and inactive account.
- `helmet`, CORS allow-list, global rate limit (100 req/min) and a stricter one on auth
  routes (10 req/min), strict DTO validation (`whitelist` + `forbidNonWhitelisted`).

## Running

```bash
docker compose up --build
```

Migrations and seed run automatically. API on `http://localhost:3001`, Swagger on
`http://localhost:3001/docs`. Demo account: `demo@solidshop.dev` / `demo12345`.

### Local development

```bash
cp .env.example .env.development   # set JWT_SECRET
docker compose up -d postgres
npm install
npx prisma migrate deploy && npm run seed
npm run start:dev
```

## Tests

```bash
npm test
```

Unit tests cover cart rules (stock, quantity cap, promotional price, cents math), login
(including the generic error cases) and the password hasher.

## License

MIT
