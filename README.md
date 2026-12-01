# UTR Sports · Móvil

Aplicación móvil para que los alumnos consulten el **material deportivo** de Coordinación Deportiva de la Universidad Tecnológica de El Retoño, soliciten préstamos y revisen su historial.

| | |
|---|---|
| API (documentación) | https://proyecto-idgs9-v1.onrender.com/api/docs/ |
| Prototipo en Figma | https://www.figma.com/design/UVMci1N8Mh0GTAAZkOkzY0/Project-2--Sport?node-id=7-2&t=suAwnZXd9dePGcxk-1 |
| APK | https://github.com/NataliaMaciasGar-3/utr-sports-loans-mobile/releases/download/v1.0.0/Proyecto.B.Sistema.de.Prestamo.de.Material.Deportivo.apk |
| App web | <https://github.com/NataliaMaciasGar-3/utr-sports-loans-web |

## Integrantes

| Nombre | Matrícula |
|---|---|
| Natalia Macías García | 4441 |

## Funcionalidades

**Alumno (USER)**
- Registro e inicio de sesión.
- Catálogo con chips de deporte, "solo disponibles", búsqueda y actualización al deslizar.
- Solicitud de préstamo: cantidad entre 1 y el stock disponible, y lista de cancha o actividad con la opción "Otro…".
- Confirmación con folio y hora de salida.
- Mis préstamos, con filtro Todos, Activos y Finalizados.

**Administrador (ADMIN)**
- Las funciones de administración se realizan en la versión web. En el móvil, una cuenta ADMIN solo ve una pestaña informativa.

## Tecnologías

React Native · Expo · React Navigation (Native Stack y Bottom Tabs) · Axios con interceptores · expo-secure-store · @expo/vector-icons

## Seguridad: doble token

| Encabezado | Propósito |
|---|---|
| `x-api-token` | Identifica a la aplicación. Se lee de `EXPO_PUBLIC_API_APP_TOKEN` |
| `Authorization: Bearer <jwt>` | Sesión del usuario, obtenida en `POST /api/auth/login` |

El JWT se guarda en `expo-secure-store` (almacenamiento cifrado del dispositivo).

- **401** fuera del login y el registro: se limpia el token y la navegación regresa a Login.
- **403:** se muestra la pantalla de acceso restringido.
- La pestaña Admin solo se registra en el navegador si el rol es ADMIN.

## Estructura

```
src/
├── components/   # ScreenLayout, ItemCard, AuthInput, SelectField, KeyboardAwareScroll...
├── context/      # AuthContext (sesión y rol)
├── navigation/   # AppNavigator (Stack + Tabs) y referencia de navegación
├── screens/      # Login, Register, Inventory, LoanRequest, Loans, Admin, Forbidden, NotFound
├── services/     # apiClient + authService, itemsService, loansService
└── utils/        # Tema de colores y utilidades de texto
```

## Instalación y ejecución

```bash
git clone https://github.com/NataliaMaciasGar-3/utr-sports-loans-mobile
cd utr-sports-loans-mobile
npm install
cp .env.example .env     # en Windows: copy .env.example .env
npx expo start -c
```

Completa `.env` con los datos del profesor:

```
EXPO_PUBLIC_API_URL=https://proyecto-idgs9-v1.onrender.com
EXPO_PUBLIC_API_APP_TOKEN=<token de aplicación>
```

Las variables `EXPO_PUBLIC_*` se incrustan al compilar. Si las cambias, reinicia con `-c` y cierra la app del teléfono por completo. El archivo `.env` no se sube a Git.

> La API está en un plan gratuito de Render: la primera petición puede tardar hasta un minuto.

## Generar el APK (compilación local)

**Requisitos:** JDK compatible con la versión de Expo del proyecto, Android SDK (Android Studio) y `ANDROID_HOME` configurada.

1. Verificar que `.env` tenga los valores reales (se toman al compilar).
2. Generar el proyecto nativo:
   ```bash
   npx expo prebuild --platform android --clean
   ```
3. Compilar:
   ```bash
   cd android
   .\gradlew.bat assembleRelease     # en Mac o Linux: ./gradlew assembleRelease
   ```
4. El APK queda en `android/app/build/outputs/apk/release/app-release.apk`.

La carpeta `android/` es código generado y no se versiona. El identificador de la app es `mx.edu.utr.sportsloans`. <!-- Ajusta si usaste otro -->

*Alternativa:* `eas.json` incluye el perfil `preview` para compilar en la nube con `npx eas-cli build --platform android --profile preview`, con las variables configuradas en el entorno *preview* de EAS.

## Flujo de trabajo (GitFlow)

| Rama | Uso |
|---|---|
| `main` | Producción. Solo recibe Pull Requests desde `develop` |
| `develop` | Integración y rama por defecto |
| `feature/*`, `fix/*` | Funcionalidades y correcciones |

Commits con prefijo: `feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`.

## Limitaciones conocidas

- El `x-api-token` queda incluido en el paquete de la app, por diseño del esquema de doble token.
- El APK se firma con la llave generada por la plantilla de Android: sirve para pruebas y entrega, no para publicar en Google Play.