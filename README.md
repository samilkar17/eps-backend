<p align="center">
  <a href="https://nestjs.com/"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="NestJS logo" /></a>
</p>

# EPS Backend

API REST de aprendizaje para gestionar afiliados de una EPS colombiana. El proyecto aplica NestJS, TypeScript, Prisma ORM y PostgreSQL para separar la validación HTTP, las reglas de negocio y la persistencia.

**Estado actual.** Los CRUD de afiliados y usuarios persisten en PostgreSQL mediante Prisma. La API todavía no tiene autenticación. Utiliza datos ficticios para los ejercicios.

[Inicio rápido](#inicio-rápido) · [API](#api) · [Arquitectura](#arquitectura) · [Migraciones](#migraciones) · [Próximos pasos](#próximos-pasos)

## Inicio rápido

Necesitas Node.js compatible con Prisma 7 (24.15 o posterior en la rama 24, o 26 o posterior), npm, Git y Docker Desktop con PostgreSQL disponible.

### 1. Instalar dependencias

```powershell
git clone https://github.com/samilkar17/eps-backend.git
cd eps-backend
npm ci
```

### 2. Preparar PostgreSQL

Si ya tienes el contenedor `eps-postgres` con la base `eps_db`, puedes reutilizarlo. Para una instalación local nueva, inicia Docker Desktop y ejecuta

```powershell
$env:POSTGRES_PASSWORD = Read-Host 'Contraseña local de PostgreSQL'
docker run -d --name eps-postgres --restart unless-stopped -e POSTGRES_USER=eps_admin -e POSTGRES_PASSWORD -e POSTGRES_DB=eps_db -p 127.0.0.1:5432:5432 -v eps_postgres_data:/var/lib/postgresql/data postgres:17
Remove-Item Env:POSTGRES_PASSWORD
```

El volumen `eps_postgres_data` conserva los datos al reemplazar el contenedor. El puerto publicado permite conectar el backend que se ejecuta en Windows.

### 3. Configurar la conexión

Crea `.env` en la raíz del proyecto con `DATABASE_URL`. Sustituye el marcador por la contraseña local que elegiste.

```dotenv
DATABASE_URL="postgresql://eps_admin:TU_CONTRASENA@127.0.0.1:5432/eps_db?schema=public"
```

Si la contraseña contiene caracteres especiales, codifícalos para una URL. El archivo `.env` es local y no se versiona. Prisma y `PrismaService` leen `DATABASE_URL`; las variables `DB_*` del ejemplo anterior no configuran la conexión actual.

### 4. Aplicar las migraciones y generar el cliente

Para una base nueva o que ya tenga este historial de migraciones aplicado, ejecuta

```powershell
npx prisma migrate deploy
npx prisma generate
```

### 5. Iniciar la API

```powershell
npm run start:dev
```

Consulta [localhost:3000/affiliates](http://localhost:3000/affiliates). Una base nueva devuelve una lista vacía hasta registrar afiliados. Puedes cambiar el puerto HTTP con `PORT`.

| Comando | Uso |
| --- | --- |
| `npm run start:dev` | Inicia NestJS y recarga los cambios |
| `npm run build` | Genera Prisma Client mediante `prebuild` y compila |
| `npm run start:prod` | Ejecuta la aplicación compilada |
| `npx prisma migrate status` | Consulta el estado de las migraciones |

## API

La URL base local es `http://localhost:3000`. Envía los cuerpos con `Content-Type: application/json`.

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/` | 200 · Mensaje de inicio |
| GET | `/affiliates` | 200 · Lista de afiliados con edad calculada |
| GET | `/affiliates?status=activo` | 200 · Filtro por `activo` o `inactivo` |
| GET | `/affiliates/:affiliateId` | 200 · Detalle de un afiliado |
| POST | `/affiliates` | 201 · Afiliado creado con estado `activo` |
| PATCH | `/affiliates/:affiliateId` | 200 · Actualización parcial |
| DELETE | `/affiliates/:affiliateId` | 204 · Eliminación sin cuerpo de respuesta |
| GET | `/users` | 200 · Lista de usuarios |
| GET | `/users/:userId` | 200 · Detalle de un usuario |
| POST | `/users` | 201 · Usuario creado |
| PATCH | `/users/:userId` | 200 · Actualización parcial |
| DELETE | `/users/:userId` | 204 · Eliminación sin cuerpo de respuesta |

### Registrar y consultar un afiliado

Con el servidor activo, ejecuta en otra terminal de PowerShell

```powershell
$base = 'http://localhost:3000'
$datos = @{
  name = 'Ana Torres'
  documentType = 'CC'
  documentNumber = '1098765432'
  birthDate = '1995-05-15'
  phone = '3001234567'
  email = ' Ana@EXAMPLE.COM '
} | ConvertTo-Json

$afiliado = Invoke-RestMethod -Method Post -Uri "$base/affiliates" -ContentType 'application/json' -Body $datos
Invoke-RestMethod -Uri "$base/affiliates/$($afiliado.id)"
```

La respuesta incluye el UUID generado por PostgreSQL, el teléfono normalizado, el correo y la edad calculada a la fecha de Colombia. Repetir el POST con el mismo tipo y número de documento devuelve **409 Conflict**. Reiniciar NestJS conserva el afiliado.

### Actualización parcial

El [DTO de actualización](src/affiliates/dto/update-affiliate.dto.ts) admite `name`, `phone` y `email`. Envía al menos uno de estos campos a `PATCH /affiliates/:affiliateId` usando el UUID recibido en el POST. Los campos omitidos conservan su valor.

| Cuerpo del PATCH | Resultado |
| --- | --- |
| `{"name":"Ana Marcela Torres"}` | 200 · Actualiza el nombre |
| `{"phone":"3101234567"}` | 200 · Guarda el celular con prefijo `+57` |
| `{"email":null}` | 200 · Elimina el correo |
| `{}`, `{"name":null}` o `{"phone":null}` | 400 · Solicitud inválida |
| `{"status":"inactivo"}` | 400 · Campo fuera del PATCH |

### Registrar un usuario

Envía este cuerpo a `POST /users` con datos ficticios

```json
{
  "name": "Ana Torres",
  "email": "ana@example.com",
  "phone": "3001234567",
  "role": "support",
  "isActive": true
}
```

El POST devuelve el UUID generado. Úsalo en `GET /users/:userId`, `PATCH /users/:userId` o `DELETE /users/:userId`. El PATCH admite `name`, `email` y `phone`. El modelo de usuarios no almacena contraseñas.

### Reglas de afiliación y errores

- **Documento.** Texto de 6 a 12 caracteres. CC, TI y CE admiten dígitos; PA admite letras y dígitos. La combinación de tipo y número es única.
- **Nacimiento.** Se valida el formato `YYYY-MM-DD`, la existencia de la fecha y que no sea futura.
- **Contacto.** El celular se normaliza con `+57`. El correo es opcional y solo su dominio se convierte a minúsculas.

| Código | Caso |
| --- | --- |
| 400 Bad Request | Cuerpo inválido, UUID mal formado o `?status=pendiente` |
| 404 Not Found | UUID válido sin afiliado correspondiente |
| 409 Conflict | Tipo y número de documento duplicados |

## Arquitectura

El [módulo raíz](src/app.module.ts) registra la configuración y los módulos. El [ValidationPipe global](src/main.ts) transforma las entradas y rechaza propiedades ajenas al DTO.

### Persistencia de afiliados

```mermaid
flowchart TD
    A["AffiliatesController"] --> B["AffiliatesService"]
    B --> C["AffiliateRepository (contrato)"]
    C -. "implementación inyectada" .-> D["PrismaAffiliateRepository"]
    D --> E["PrismaService"]
    E --> F[("PostgreSQL")]
```

[AffiliatesModule](src/affiliates/affiliates.module.ts) registra `AffiliateRepository` con `PrismaAffiliateRepository` como implementación. El servicio define el estado inicial y traduce el documento duplicado a una respuesta HTTP 409. El repositorio convierte entre el modelo de Prisma y la interfaz de afiliado, incluida la fecha de nacimiento.

[DatabaseModule](src/database/database.module.ts) exporta [PrismaService](src/database/prisma/prisma.service.ts), que administra el cliente y su conexión. PostgreSQL garantiza la unicidad del documento mediante un índice compuesto.

### Usuarios

[UsersModule](src/users/users.module.ts) registra [PrismaUserRepository](src/users/repositories/prisma-user.repository.ts) como implementación de `UserRepository`. El servicio delega las consultas y escrituras al repositorio mediante `PrismaService`.

### Organización del código

```text
prisma/
├── schema.prisma     Modelo y mapeos de PostgreSQL
└── migrations/       Historial SQL
src/
├── affiliates/       CRUD, DTO, validadores y repositorio Prisma
├── common/           Pipes compartidos
├── database/         Módulo y servicio de Prisma
├── users/            CRUD, DTO y repositorio Prisma
├── utils/            Utilidades de fecha para Colombia
├── app.module.ts
└── main.ts
```

El proyecto utiliza NestJS 12, TypeScript, Prisma 7, `class-validator`, `class-transformer` y `date-fns`. El cliente generado se escribe en `src/generated/prisma` y se excluye de Git.

## Migraciones

El historial incluye `0_init` como estructura inicial y `complete_affiliate` para los campos de afiliación y su restricción única.

En desarrollo, después de modificar `schema.prisma`, crea una migración con un nombre descriptivo y regenera el cliente

```powershell
npx prisma migrate dev --name nombre_del_cambio
npx prisma generate
```

Revisa el SQL generado antes de aplicarlo cuando necesites adaptar datos existentes. Puedes generar la migración sin aplicarla con `--create-only`. La migración de ampliación requiere una tabla vacía o una preparación previa de los datos para las columnas obligatorias. Para aplicar migraciones ya versionadas en otros entornos, utiliza `npx prisma migrate deploy`.

## Próximos pasos

- [x] Persistir el CRUD de afiliados con Prisma y PostgreSQL.
- [x] Incorporar persistencia al módulo de usuarios.
- [ ] Incorporar autenticación y autorización.
- [ ] Documentar la API con OpenAPI y preparar un despliegue de demostración en AWS.
