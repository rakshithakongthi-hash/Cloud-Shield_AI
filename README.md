# CloudShield AI

Third-party vendor and cloud infrastructure risk command center built with Vite, React, Tailwind CSS, React Router, Recharts, and Lucide icons.

> **Prototype & Simulated Data Notice**
> All vendor, server, vulnerability, dependency, alert, and activity datasets in `src/utils/demoData.js` are strictly **Simulated**.
>
> **Demo Authentication Notice**
> The credentials below are demo credentials for this frontend prototype only (`src/services/authService.js` + `localStorage`). Real authentication, session verification, and role enforcement will come from **Supabase Auth** and **PostgreSQL Row Level Security (RLS)**.

## Demo Accounts

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| **Admin** | `admin@technova.com` | `Admin@123` | Full access (including Users, Settings, and delete actions) |
| **Analyst** | `analyst@technova.com` | `Analyst@123` | Read-only across monitoring views; cannot access Users/Settings or delete items |

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
