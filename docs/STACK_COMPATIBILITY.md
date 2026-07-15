# Openship + Openfront compatibility guide

This template is designed to run beside `pathtoresiliencebv/openfront-template` without port or database collisions.

## Supported pair

| Layer | Openship | Openfront | Compatibility rule |
| --- | --- | --- | --- |
| Node.js | `>=20.0.0` | `>=20.0.0` | Same runtime floor |
| Next.js | `^16.0.10` | `^16.0.10` | Same major and patch baseline |
| React | `^19.2.2` | `^19.2.2` | Same major and patch baseline |
| Keystone | `^6.5.1` | `^6.5.1` | Same GraphQL/auth model generation |
| GraphQL | `^16.11.0` | `^16.11.0` | Same transport major |
| Prisma | `6.5.0` | `^6.10.1` | Separate databases; same major |
| App port | `3100` | `3000` | No collision |
| PostgreSQL host port | `54322` | `54321` | No collision |

Run `npm run template:check` with both repositories in the same parent directory to verify the shared runtime majors automatically.

## Local pair startup

```bash
# Terminal 1
cd openfront-template
cp .env.example .env
docker compose up -d postgres
npm ci
npm run dev

# Terminal 2
cd openship-template
cp .env.example .env
docker compose up -d postgres
npm ci
npm run dev
```

## Choose the correct Openfront role

- Use Openfront as a **shop** when customer orders originate in the Openfront storefront and Openship should route them to a supplier or 3PL.
- Use Openfront as a **channel** when Openship should create fulfillment purchases against inventory managed by a second Openfront instance.

Both adapters are already included:

- `features/integrations/shop/openfront.ts`
- `features/integrations/channel/openfront.ts`

They use OAuth access and refresh tokens, Openfront's GraphQL endpoint, and signed webhooks.

## OAuth setup

1. Start both templates and complete their first-user onboarding.
2. In Openfront, create an OAuth application at `/dashboard/platform/apps`.
3. Register `http://localhost:3100/api/oauth/callback` as the local callback URL.
4. In Openship, create an Openfront platform with domain `http://localhost:3000` (no trailing slash), the OAuth client ID and the client secret.
5. Connect the platform as a shop or channel and approve the requested scopes in Openfront.
6. For a shop connection, subscribe to order events, add a channel, create product matches, and create a link.
7. Test product search, one order, fulfillment creation and tracking propagation.

For production, both application origins must be public HTTPS URLs so OAuth redirects and webhooks can reach them.

## Contract coverage

| Direction | Contract |
| --- | --- |
| Openship to Openfront | `POST /api/graphql` with bearer token |
| OAuth exchange | `POST /api/oauth/token` |
| Openfront to Openship | Signed order and fulfillment webhooks |
| Product matching | Openfront product and variant IDs |
| Order creation | Openfront cart/order mutations from the channel adapter |

## Known upstream baseline

- The template migrates `npm run lint` from the removed `next lint` command to ESLint. Existing upstream source violations may still fail a full lint; `npm run lint:template` validates the template-owned script.
- A standalone TypeScript check currently reports upstream type debt; do not treat that as a failure introduced by this template wrapper.
- The Openfront channel adapter does not support `ORDER_CANCELLED` subscriptions; tracking/fulfillment is the supported callback direction.
- `OPENFRONT-INTEGRATION.md` is an upstream implementation note. This guide describes the actual checked-in adapter contract.

## Safe upgrade sequence

1. Pull upstream changes into one template at a time.
2. Run `npm ci` and `npm run template:check` in both repositories.
3. Compare every GraphQL operation in both Openfront adapters with Openfront's generated schema.
4. Test OAuth authorization and refresh, product search, order import, purchase creation, webhook delivery and tracking.
5. Only then update the matching template release.
