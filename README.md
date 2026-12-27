<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# EPS Backend

API REST de aprendizaje para gestionar afiliados y actualizar perfiles de usuario en el contexto de una EPS colombiana. El proyecto explora cómo separar la validación HTTP, las reglas de negocio y el acceso a datos con NestJS y TypeScript.

**Estado actual** · Ejecución local, almacenamiento en memoria y rutas sin autenticación. Al reiniciar el proceso se recuperan los registros iniciales. Usa exclusivamente datos ficticios.

[Inicio rápido](#inicio-rápido) · [API](#api) · [Arquitectura](#arquitectura) · [Próximos pasos](#próximos-pasos)

## Inicio rápido

Entorno de referencia con Node.js 26.15.0, npm 10.5.2 y Git. El CLI de Nest se instala con las dependencias del proyecto.

```bash
git clone https://github.com/samilkar17/eps-backend.git
cd eps-backend
npm ci
npm run start:dev
```

Abre [localhost:3000/affiliates](http://localhost:3000/affiliates) para consultar el listado inicial. Puedes configurar otro puerto mediante la variable de entorno `PORT`. La aplicación arranca sin base de datos, Docker ni cuenta de AWS.

| Comando | Uso |
| --- | --- |
| `npm run start:dev` | Inicia el servidor y recarga los cambios |
| `npm run build` | Compila la aplicación en `dist/` |
| `npm run start:prod` | Ejecuta la aplicación compilada |

## API

La URL base local es `http://localhost:3000`. Envía los cuerpos de las peticiones con `Content-Type: application/json`.

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/` | 200 · Mensaje de inicio |
| GET | `/affiliates` | 200 · Lista de afiliados con edad calculada |
| GET | `/affiliates?status=activo` | 200 · Filtro por `activo` o `inactivo` |
| GET | `/affiliates/:affiliateId` | 200 · Detalle de un afiliado |
| POST | `/affiliates` | 201 · Afiliado creado con estado `activo` |
| PATCH | `/affiliates/:affiliateId` | 200 · Afiliado actualizado |
| DELETE | `/affiliates/:affiliateId` | 204 · Eliminación sin cuerpo de respuesta |
| PATCH | `/users/:userId` | 200 · Perfil actualizado |

### Registrar y consultar un afiliado

En una segunda terminal de PowerShell, ejecuta este ejemplo con el servidor activo. La consulta utiliza el identificador generado por el POST.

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

La respuesta incluye el teléfono `+573001234567`, el correo `Ana@example.com` y la edad en años cumplidos a la fecha de Colombia. Si repites el POST durante la misma ejecución, recibirás **409 Conflict** por la combinación de tipo y número de documento.

### Actualizar un perfil

Para cambiar únicamente el nombre del usuario de prueba `user-001`, envía este cuerpo a `PATCH /users/user-001`.

```json
{
  "name": "Ana Torres"
}
```

El endpoint admite `name`, `phone` y `email`. Conserva los campos omitidos y excluye la contraseña en la respuesta. Intentar modificar `role`, `password` o `isActive` produce un 400.

### Actualizar parcialmente un afiliado

El [DTO de actualización](src/affiliates/dto/update-affiliate.dto.ts) combina `PickType` y `PartialType` para admitir únicamente `name`, `phone` y `email`. Envía al menos uno de estos campos. Los que omitas conservan su valor.

Para cambiar solo el nombre, envía este cuerpo a `PATCH /affiliates/afi-001`.

```json
{
  "name": "Laura Marcela"
}
```

La API devuelve 200 con el afiliado actualizado. Puedes comprobar el cambio con `GET /affiliates/afi-001`.

| Cuerpo del PATCH | Resultado |
| --- | --- |
| `{"phone":"3101234567"}` | 200 · Guarda el teléfono como `+573101234567` |
| `{"email":null}` | 200 · Elimina el correo |
| `{}`, `{"name":null}` o `{"phone":null}` | 400 · Rechaza la solicitud |
| `{"status":"inactivo"}` | 400 · El estado queda fuera de los campos editables |

El registro mediante `POST /affiliates` sigue exigiendo nombre y teléfono.

### Reglas de afiliación y errores

Las siguientes reglas pertenecen al ejercicio y pueden evolucionar con el modelo de negocio.

- **Documento.** Se recibe como texto de 6 a 12 caracteres. CC, TI y CE admiten dígitos. El pasaporte (PA) también admite letras.
- **Nacimiento.** Se valida el formato `YYYY-MM-DD`, la existencia de la fecha y que no sea futura. La edad se calcula al construir la respuesta.
- **Contacto.** Se normaliza el celular colombiano con el prefijo `+57`. El correo es opcional y solo su dominio se convierte a minúsculas.

| Código | Caso reproducible |
| --- | --- |
| 400 Bad Request | Enviar un PATCH vacío, un campo no permitido o consultar `?status=pendiente` |
| 404 Not Found | Consultar un identificador de afiliado inexistente |
| 409 Conflict | Registrar dos veces el mismo tipo y número de documento |

## Arquitectura

El [módulo raíz](src/app.module.ts) agrupa afiliados y usuarios. El [ValidationPipe global](src/main.ts) transforma las entradas y rechaza propiedades ajenas al DTO. En los PATCH, [NonEmptyBodyPipe](src/common/pipes/non-empty-body/non-empty-body.pipe.ts) comprueba que haya al menos un valor distinto de `undefined`.

### Recorrido de una actualización de usuario

```mermaid
flowchart TD
    A["PATCH /users/:userId"] --> B["ValidationPipe y NonEmptyBodyPipe"]
    B --> C["UsersController"]
    C --> D["UsersService.update"]
    D --> E["UsersRepository.findById"]
    E --> F["InMemoryUsersRepository"]
    F --> G[("Usuarios en memoria")]
    D --> H["UsersController construye UserResponseDto"]
    H --> I["200 OK"]
```

**Inyección de dependencias.** [UsersModule](src/users/users.module.ts) registra la clase abstracta [UsersRepository](src/users/repositories/user.repository.ts) como identificador de inyección. Nest entrega una instancia de [InMemoryUsersRepository](src/users/repositories/in-memory-users.repository.ts) al servicio.

```typescript
{
  provide: UsersRepository,
  useClass: InMemoryUsersRepository,
}
```

**Alcance del patrón repositorio.** El contrato actual cubre la consulta por identificador. [UsersService](src/users/users.service.ts) modifica la referencia devuelta por el arreglo. Antes de migrar a PostgreSQL habrá que agregar una operación de escritura explícita al contrato. [AffiliatesService](src/affiliates/affiliates.service.ts) todavía gestiona su propia colección.

**Respuestas HTTP.** [AffiliateResponseDto](src/affiliates/dto/affiliate-response.dto.ts) calcula la edad y [UserResponseDto](src/users/dto/user-response.dto.ts) selecciona los campos públicos del usuario mediante asignaciones explícitas.

### Organización del código

```text
src/
├── affiliates/   CRUD, filtros, validadores y DTOs de afiliados
├── common/       Pipes compartidos entre módulos
├── data/         Registros iniciales de usuarios
├── users/        Perfiles, servicio y repositorios
├── utils/        Utilidades de fecha para Colombia
├── app.module.ts
└── main.ts
```

El proyecto usa NestJS 12 con Express y TypeScript 6. Las validaciones y transformaciones usan `class-validator` y `class-transformer`. Los DTOs reutilizan campos con `@nestjs/mapped-types` y el cálculo de edad utiliza `date-fns`. Consulta [package.json](package.json) para ver las dependencias y los scripts.

## Próximos pasos

- [x] Recuperar la actualización parcial de afiliados y comprobar los campos omitidos y nulos.
- [ ] Incorporar una operación de escritura al repositorio de usuarios.
- [ ] Implementar persistencia con PostgreSQL y Prisma, incluidas migraciones y restricciones de unicidad.
- [ ] Incorporar autenticación y autorización antes de exponer datos de usuarios.
- [ ] Documentar la API con OpenAPI y preparar un despliegue de demostración en AWS.
