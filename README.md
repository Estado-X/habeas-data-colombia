# Que borren tus datos o dejen de llamarte

**[Español](#español) · [English](#english)**

![Carta de hábeas data para Colombia: el formulario a la izquierda y la carta armándose a la derecha](docs/captura.png)

## Español

Herramienta abierta y gratis para **armar la carta con la que le pides a una empresa qué datos tuyos tiene, que los borre o que deje de llamarte**, con la ley colombiana citada, el plazo que tiene para responder y qué hacer si no lo hace.

**Ábrela aquí:** https://estado-x.github.io/habeas-data-colombia/

### Qué hace

Escoges qué quieres pedir y la carta se arma a la vista mientras escribes:

| Carta | Para qué | Norma | Plazo |
|---|---|---|---|
| ¿Qué datos míos tienen? | Saber qué guardan, para qué, de dónde los sacaron y a quién se los dieron | Ley 1581 de 2012, arts. 8 y 14 | 10 días hábiles (+5 si avisan) |
| Bórrenlos o dejen de usarlos | Suprimir los datos, revocar la autorización para publicidad, o corregirlos | Ley 1581, arts. 8 y 15; Decreto 1074 de 2015, art. 2.2.2.25.2.6 | 15 días hábiles (+8 si avisan) |
| Dejen de llamarme o escribirme | Publicidad y ventas (con revocatoria de la autorización), o cobranzas fuera de las reglas | Ley 2300 de 2023 («Dejen de fregar»), arts. 2 a 7; para publicidad, también Ley 1581, art. 15 | Publicidad: 15 días hábiles (+8 si avisan). Cobranza: la ley no fija plazo; los canales autorizados rigen desde que reciben la carta |
| Ya la mandé y no me respondieron | La queja ante la SIC o, para cobranzas de entidades vigiladas, ante la Superintendencia Financiera | Ley 1581, art. 16; Decreto 1074, art. 2.2.2.25.2.6; Ley 2300, art. 9 | Desde el día hábil siguiente al plazo (o ya, si respondieron mal) |

Además:

- **La carta a la vista:** en computador, el formulario a la izquierda y la carta con el plazo a la derecha; en celular, una barra con la fecha límite y «Ver mi carta». Lo que falta queda marcado entre corchetes.
- **Calcula la fecha límite** en días hábiles, con los festivos de Colombia (Semana Santa, los que se corren al lunes y, desde 2026, el 9 de julio de la Ley 2578 de 2026).
- **«Agéndalo»:** descarga un archivo de calendario (.ics) con dos recordatorios: el día en que vence el plazo y el día desde el que puedes quejarte. No necesita cuenta.
- **«¿A qué correo la mando?»:** un directorio abierto (`datos/empresas.csv`) con el canal de datos personales de algunas empresas, cada uno con su fuente y la fecha de revisión. Al escribir la empresa, la página propone el correo y te pide verificarlo.
- **La queja:** con la carta que mandaste, la fecha y lo que pasó, arma el texto con hechos, peticiones y anexos, te dice desde cuándo puedes radicarla y dónde.
- Te deja **copiar la carta, abrirla en tu correo o imprimirla y guardarla en PDF**.

### Cómo funciona

- Es una página estática (HTML, CSS y JavaScript) publicada con GitHub Pages. No tiene servidor ni base de datos, no necesita claves y **no envía a ningún lado** lo que escribes. No guarda nada: al cerrar la página, se borra.
- `assets/cartas.js` tiene el texto de las cartas; `assets/queja.js`, la queja; `assets/plazos.js` calcula los días hábiles y los festivos; `assets/calendario.js` arma el archivo de calendario; `assets/directorio.js` lee `datos/empresas.csv`; `assets/app.js` es la interfaz.
- Las pruebas, en `pruebas/`, revisan los festivos de 2026 y 2027, los plazos, las cartas, la queja, el calendario y cada fila del directorio.
- Los plazos se cuentan desde el día siguiente al envío, de lunes a viernes, sin festivos.

### Úsala o adáptala

1. Haz un fork de este repositorio.
2. Activa GitHub Pages (Settings → Pages → rama `main`, carpeta raíz).
3. Para probarla en tu computador: `python -m http.server` y abre `http://localhost:8000`. Para correr las pruebas: `node --test pruebas/` (Node 18 o superior, sin instalar nada).

Si cambia una norma, el texto está en `assets/cartas.js` y `assets/queja.js`, y los plazos en `TIPOS`, en `assets/cartas.js`.

### Cómo colaborar

Es abierta y gratis: úsala, cópiala y mejórala. No necesitas saber programar para ayudar.

- **Agrega la empresa que te llama todos los días** al directorio, con el enlace a su política de tratamiento y la fecha en que la revisaste.
- **Avisa si la ley cambió** o si un plazo te da distinto.
- **Mejora las cartas o la queja** si ya las usaste.

Abre un aviso en [Issues](https://github.com/Estado-X/habeas-data-colombia/issues/new/choose) y lee las reglas en [CONTRIBUTING.md](CONTRIBUTING.md).

### Límites

- Es una guía para ejercer tus derechos, **no asesoría legal**. Para un caso con daños, demandas o una deuda en discusión, consulta a un abogado.
- Los reportes en centrales de riesgo (Datacrédito, TransUnion) tienen sus propias reglas (Ley 1266 de 2008) y otro trámite.
- Pedir que dejen de llamarte por una deuda no borra la deuda: solo pone reglas a cómo te contactan.
- Si tienes un deber legal o contractual de seguir en la base de datos, la empresa puede negarse a borrar ciertos datos, pero debe decirte por qué.
- El directorio es una ayuda: los correos cambian. Verifica siempre en la política de la empresa antes de enviar.
- La fecha límite es una referencia: si envías el correo fuera del horario de la empresa, puede contarse desde el día hábil siguiente.
- Los canales de queja de la SIC y de la Superintendencia Financiera se revisaron el 26 nov 2026 y pueden cambiar.

### Fuentes (revisadas el 26 nov 2026)

- Constitución Política, art. 15; Ley 1581 de 2012 (arts. 8, 14, 15 y 16); Ley 2300 de 2023 (arts. 2 a 9); Ley 2578 de 2026 (art. 6): texto en la Secretaría del Senado (actualizada al 15 nov 2026).
- Decreto 1074 de 2015, art. 2.2.2.25.2.6: Gestor Normativo de Función Pública.
- Queja ante la SIC: preguntas frecuentes de la Delegatura para la Protección de Datos Personales (2022) y sede electrónica de la SIC (formulario de PQRSF).
- Queja ante la Superintendencia Financiera: página «Quejas contra entidades vigiladas» (modificada el 6 nov 2026).
- Directorio: la política de tratamiento de cada empresa, enlazada en cada fila.

### Crédito

- Inspirada en [Datenanfragen.de](https://github.com/datenanfragen/website) (licencia MIT), que hace lo mismo para el reglamento europeo de protección de datos. No reutiliza su código.
- El archivo de calendario se basa en el de [carro-al-dia-colombia](https://github.com/Estado-X/carro-al-dia-colombia) (licencia MIT).

### Hecho por Estado X

[Estado X](https://estadox.com) · Licencia MIT. ¿Eres abogado o abogada? Herramientas como esta se aprenden a armar en el curso IA para Abogados de Estado X.

---

## English

An open, free tool to **write the letter that asks a company in Colombia what personal data it holds about you, to delete it, or to stop calling you**, citing Colombian law, with the response deadline and what to do if the company does not answer.

**Open it here:** https://estado-x.github.io/habeas-data-colombia/

### What it does

Three letters: an access request (Law 1581 of 2012, art. 14, 10 business days), a deletion, opt-out or correction claim (art. 15, 15 business days) and a request to stop marketing or abusive debt-collection contact (Law 2300 of 2023, the «Dejen de fregar» law). The letter builds live as you type. It computes the deadline in business days with Colombian public holidays, saves the key dates to your calendar (.ics), suggests the company's data-protection email from an open directory (each entry with its official source and review date), and drafts the complaint to the SIC or the Financial Superintendency if the company does not answer.

### How it works

A static page on GitHub Pages: no server, no database, no keys, and **nothing you type leaves your browser**. Tests: `node --test pruebas/`.

### Contributing

Open and free. Add a company to `datos/empresas.csv` (official source and review date required), report a law change or a wrong deadline. See [CONTRIBUTING.md](CONTRIBUTING.md) (in Spanish).

### Limits

A guide to exercise your rights, **not legal advice**. Credit-bureau reports follow a different law (Law 1266 of 2008). Asking a collector to change how it contacts you does not cancel the debt.

### Credits

Inspired by [Datenanfragen.de](https://github.com/datenanfragen/website) (MIT), which does the same for the EU GDPR; no code reused.

### Made by Estado X

[Estado X](https://estadox.com) · MIT License.
