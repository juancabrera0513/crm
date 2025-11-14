# Domi MVP CRM

Mini-CRM para leads con usuarios, estados (colores) y registro de acciones (call/email/sms/note) usando **React + Vite + Tailwind + Supabase**.

## 1) Requisitos
- Node 18+ (o 20+)
- Cuenta en Supabase (Free ok)

## 2) Crear proyecto en Supabase y ejecutar SQL
1. Crea un proyecto en https://app.supabase.com
2. Ve a **SQL Editor** y pega el contenido de `supabase/schema.sql`. Ejecuta todo.
3. (Opcional) Marca tu usuario como admin en la tabla `profiles` (role='admin').

## 3) Variables de entorno
Copia `.env.example` a `.env.local` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` de tu proyecto.

## 4) Instalar y correr
```bash
npm i
npm run dev
```

## 5) Flujos
- Sign up / Sign in por email+password (Supabase Auth).
- Cada usuario ve **solo sus leads** (RLS).
- Crear lead (name, phone, website, field1, field2).
- Acciones rápidas: **Llamé**, **Email**, **Texto**, **Nota** (crea `activity` y puede actualizar `status`).
- Cambiar **status**: NEW, PENDING, CONTACTED, QUALIFIED, UNREACHABLE, DO_NOT_CONTACT, WON, LOST.
- Colores por estado (chips).

## 6) Roadmap
- Import CSV, dashboards, permisos avanzados (manager/admin), WhatsApp/SMS reales (Twilio), recordatorios.
