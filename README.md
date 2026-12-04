# StudioSite — commercial platform foundation

StudioSite is evolving from a static website-builder prototype into a multi-tenant website platform for businesses.

## Included in this build

- Next.js application foundation with responsive workspace UI.
- Supabase email magic-link authentication.
- Authenticated project create/list API.
- Zod input validation and owner-scoped database queries.
- PostgreSQL schema for companies, team memberships, projects, custom domains and subscriptions.
- Row Level Security (RLS) policies for private projects and account data.
- Environment variable template; secrets are server-side only.
- Original standalone prototype remains available at `/index.html` in the repository.

## Local setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Enable Email authentication and configure the allowed redirect URL for your app.
4. Create a **private** Storage bucket called `site-assets`. Add Storage policies before enabling uploads.
5. Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon key.
6. Run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Platform roadmap and production gates

| Capability | Current state | Next implementation |
| --- | --- | --- |
| Company accounts | Email magic-link sign-in foundation | Company creation, invitations, roles and team management |
| Project saving | Create/list API and schema | Full editor autosave, version history and restore |
| Templates & brand | Three template choices in workspace | Connect existing live editor and save all page sections |
| Image uploads | Private bucket design documented | Signed upload flow, file validation, quotas and image optimisation |
| Hosting | Project publishing status in schema | Static rendering, deployment pipeline and rollback |
| Custom domains | Domain records and verification status | DNS verification, TLS provisioning and Vercel domain API |
| Subscriptions | Plans and subscription records in schema | PayFast recurring checkout, signed ITN validation, entitlement enforcement |
| Operations | Environment template | Monitoring, backups, abuse controls, privacy and support workflows |

## Payments and domain safety

No payment is taken by this starter. Configure PayFast merchant credentials only as server-side environment variables, implement and test recurring billing in the PayFast sandbox, verify ITN signatures and source IPs, and only then grant paid entitlements. Never trust a browser redirect as proof of payment.

Custom domains require DNS ownership verification before routing traffic or issuing TLS certificates. Do not point customer domains at an unverified project.

## Important

This is an application foundation, not yet a production-ready paid SaaS. Before accepting customers, complete the roadmap items, test RLS policies with multiple accounts, add storage policies and quotas, configure backups/monitoring, and publish terms, privacy and refund policies appropriate to your market.
