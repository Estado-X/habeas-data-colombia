# Cómo colaborar

Esta herramienta es abierta y gratis: úsala, cópiala a tu cuenta (fork) y mejórala. No necesitas saber programar para ayudar: basta con abrir un aviso (issue) en GitHub.

## Formas de ayudar

| Qué | Cómo |
|---|---|
| **Agregar una empresa al directorio** | Abre el aviso «Agrega o corrige una empresa del directorio». Si sabes usar git, agrega la fila a `datos/empresas.csv` y abre un pull request. |
| **Corregir un correo que cambió** | El mismo aviso, con el dato que estaba mal y el enlace donde viste el nuevo. |
| **Avisar que la ley cambió** | Aviso «La ley cambió», con el enlace a la fuente oficial. |
| **El plazo te da distinto** | Aviso «El plazo me da distinto», con las fechas (sin tus datos personales). |
| **Mejorar una carta o la queja** | Si ya la usaste y sabes qué respondió la empresa o la Superintendencia, cuéntalo en un aviso. |
| **Traducir la página** | Abre un aviso antes de empezar, para no duplicar trabajo. |

## Reglas del directorio (`datos/empresas.csv`)

Cada fila es una empresa, con estas columnas:

| Columna | Qué va |
|---|---|
| `empresa` | Razón social, como aparece en su política |
| `buscar` | Nombres con los que la gente la escribe, separados por `\|` (por ejemplo `claro\|comcel`) |
| `nit` | Si la política lo trae; si no, vacío |
| `sector` | `telecomunicaciones`, `banco`, `cobranza`, `aseguradora` u `otro` |
| `canal` | El correo de datos personales, o el enlace del formulario |
| `tipo_canal` | `correo` o `formulario` |
| `fuente` | Enlace a la política de tratamiento de la propia empresa donde aparece el canal |
| `revisado` | Fecha en que lo revisaste, en formato `AAAA-MM-DD` |
| `nota` | Lo que sirva saber (por ejemplo, si el correo sale en un aviso y no en la política) |

- **Solo canales de empresas**, nunca correos de personas con nombre propio. Si una contribución trae un correo personal, no se acepta.
- **Solo fuentes oficiales:** la política de tratamiento de datos en la página de la propia empresa. No sirven directorios de terceros, foros ni capturas sin enlace.
- **Siempre con fecha de revisión.** Si revisas una fila y sigue igual, actualiza la fecha.
- Las pruebas (`node --test pruebas/`) revisan que cada fila tenga canal, fuente con `https://`, sector y fecha. Si el correo y la fuente son de dominios distintos, la fila necesita una nota que lo explique.

## Normas y plazos

- El texto de las cartas está en `assets/cartas.js`, la queja en `assets/queja.js`, los plazos en `TIPOS` (`assets/cartas.js`) y los festivos en `assets/plazos.js`.
- Todo dato legal va con su fuente oficial y la fecha en que se leyó. Lo que no se pueda comprobar no entra.
- La herramienta no da asesoría legal: las cartas y la queja usan lenguaje prudente y citan la norma.

## Para probar en tu computador

```
python -m http.server
```

Abre `http://localhost:8000`. Para correr las pruebas: `node --test pruebas/` (Node 18 o superior, sin instalar nada).

## Seguridad

No subas datos personales: ni en los avisos, ni en las capturas, ni en el código. Para los ejemplos usa datos inventados (`ana@ejemplo.co`).
