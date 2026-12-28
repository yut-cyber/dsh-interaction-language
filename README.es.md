<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — Idioma de interacción" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4, dos versiones">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="versión 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="Licencia MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="Plugin de DSH">
</p>

# Idioma de interacción (dsh-interaction-language)

**Haz que el proceso con herramientas y los informes del Agent de DSH usen el idioma que elijas** —— 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / seguir al usuario (chino simplificado por defecto). Los usuarios de DSH están repartidos por todo el mundo, así que el idioma de interacción no se limita al chino: zh es el punto de partida, no el techo. Dicho desde el principio: los informes de progreso y la respuesta final ya siguen el idioma del usuario (si preguntas en español, lo más probable es que responda en español); eso no es mérito del plugin. Lo que el plugin aporta son tres cosas que el modelo, por defecto, no hace de forma fiable: unificar las descripciones de las llamadas a herramientas en el idioma elegido, ofrecer una interpretación en ese idioma cuando hay un error (causa / impacto / siguiente paso) y normalizar el informe de entrega en tareas de varios pasos (estado / archivos modificados / resultado de la verificación / asuntos pendientes). Los comandos, el código y la salida se conservan tal cual.

Añade al runtime-context del Agent instrucciones sobre el idioma de interacción y las normas de informe: descripciones de llamadas a herramientas (incluido el `run_code.description` de PTC), interpretación de errores e informe de entrega, y además fija el idioma y el formato del progreso por etapas y de la respuesta final (para evitar desviaciones en tareas largas). El plugin no lee el contenido del usuario, no se conecta a la red, no escribe archivos ni modifica el preset, la persona o el schema de las herramientas. Tampoco genera solicitudes adicionales al modelo.

## Comparación de efectos

| Escenario | Sin activar (comportamiento por defecto del modelo) | Activado |
| --- | --- | --- |
| Descripción de la llamada a herramienta | `Run node --version to check the version` (a menudo en inglés) | `Ejecutar node --version para comprobar la versión de Node` |
| Cuando hay un error | Puede limitarse a pegar el error original en inglés | Conserva el texto original clave + interpretación en el idioma elegido: causa / impacto / siguiente paso |
| Entrega de varios pasos | Informe arbitrario; a menudo no queda claro si se verificó | Primero el estado y, según haga falta, archivos modificados, resultado de la verificación y asuntos pendientes |
| Progreso por etapas / respuesta final | Ya sigue el idioma del usuario, normalmente español | También en español, pero con el idioma y el formato fijados, menos propenso a desviarse en tareas largas |

> La tabla anterior es ilustrativa; se trata de una restricción blanda mediante prompt y el comportamiento real depende del modelo (véase «Limitaciones»). Las capturas siguientes son una comparación real de la misma tarea antes y después de instalar el plugin (ejemplo con chino configurado).

### Descripción de herramientas

| Antes de instalar el plugin | Después de instalar el plugin |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="Antes de instalar el plugin: descripción de la herramienta en inglés"> | <img src="assets/after-1-tool.png" width="420" alt="Después de instalar el plugin: descripción de la herramienta en chino"> |

### Interpretación de errores

| Antes de instalar el plugin | Después de instalar el plugin |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="Antes de instalar el plugin: interpretación del error"> | <img src="assets/after-2-error.png" width="420" alt="Después de instalar el plugin: interpretación del error en chino"> |

### Informe de entrega

| Antes de instalar el plugin | Después de instalar el plugin |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="Antes de instalar el plugin: informe de entrega"> | <img src="assets/after-3-report.png" width="420" alt="Después de instalar el plugin: informe de entrega"> |

## Versiones compatibles

- **Compatibilidad declarada**: DSH `>=0.3.0-rc.3 <0.5.0` (el `engines.dsh` de `package.json`), que cubre 0.3.0-rc.3 y 0.4.0-rc.1.
- Los cambios relacionados de 0.4 (la clave de servicio de Cordis pasa a usar dos puntos, validación estricta de schema) ya están adaptados de forma defensiva; aun así, para el uso real en el escritorio 0.4 se recomienda verificar primero la página de configuración y la tarjeta de `/language` en un profile de prueba.

## Instalación y desinstalación

Instalar desde GitHub (recomendado):

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

Desinstalar:

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

En desarrollo local también puedes instalar enlazando el directorio de código fuente local (sustituye la ruta por la ubicación de tu propio clon; mientras esté instalado mediante enlace, conserva el directorio de código fuente: si lo mueves, tendrás que reinstalar):

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

El comando hace que DSH actualice el registro de plugins del profile `web`, usando el pnpm ya disponible en tu máquina.

## Configuración

Activado por defecto, en chino simplificado y con recordatorio antidesviación cada 20 pasos: funciona sin cambiar ninguna configuración. Solo hay tres ajustes: el interruptor general, el idioma global y el intervalo del recordatorio antidesviación. Las descripciones de herramientas, los informes de progreso y la respuesta final siguen todos el idioma global, sin ajustes por canal (la configuración `channels` de versiones anteriores se ignora).

Cuando necesites cambiarlo, elige cualquiera de estas cuatro vías:

- **Menú `/language`**: escribe `/language` en el chat y aparecerá un menú para elegir (el valor actual lleva la marca ✓(actual); idioma global, activar/desactivar el idioma de interacción, antidesviación 0/10/20/50 pasos y restablecer valores por defecto, con una segunda confirmación para restablecer)
- **Comando `/language`**: `/language zh-TW` cambia el idioma global, `/language reminder=10` cambia el intervalo antidesviación, `/language on|off` activa o desactiva, `/language reset` restablece los valores por defecto (requiere confirmación; el nombre del comando solo admite inglés en minúsculas). El nombre antiguo `/zh` se conserva como alias de compatibilidad y, al invocarlo, avisa de que se ha migrado a `/language`
- **Página de plugins**: abre la página «Plugins» de DSH → la fila de este plugin → «Configuración»; los cambios surten efecto de inmediato
- **Configuración yaml**: modifica el `config` de esa fila en el profile (escritura equivalente):

```yaml
config:
  enabled: true
  # Idioma global: zh-CN (chino simplificado, por defecto) / zh-TW (chino tradicional) / en (English)
  # / ja (日本語) / ko (한국어) / es (Español) / fr (Français) / de (Deutsch)
  # / pt (Português) / ru (Русский)
  # / auto (sigue el idioma principal del mensaje más reciente del usuario; si no puede determinarse, usa chino simplificado).
  language: zh-CN
  # Intervalo del recordatorio antidesviación (pasos): reenvía un recordatorio de idioma cada N pasos; 0 lo desactiva.
  reminderEverySteps: 20
```

- El idioma que el usuario indique explícitamente en la sesión actual tiene prioridad sobre la configuración; si luego cambia de opinión, manda la indicación más reciente.
- Los informes de progreso tienen un formato fijo: en tareas de varios pasos o largas incluyen, según haga falta, cinco elementos: «Etapa / Completado / Actual / Siguiente paso / Bloqueos» (en Completado solo van hechos confirmados, y Bloqueos se omite si no hay ninguno); las tareas cortas se explican en una frase, sin rellenar la plantilla por rellenar. Los nombres de campo de la plantilla siguen el idioma global, sin necesidad de configurarlos aparte.
- Si la configuración está mal escrita (un ajuste desconocido o un valor de idioma fuera del rango de opciones), dará un error directamente indicando los valores posibles; no fallará en silencio. La excepción es la configuración `channels` de versiones anteriores, que se ignora por compatibilidad.

## Desactivar la inyección

En «Plugins», dentro de «Plugins instalados», busca «Idioma de interacción» y apaga el interruptor de activación. También puedes cambiar `config.enabled` a `false` en el `cordis.patch.yml` del propio plugin y recargar el plugin o reiniciar el servicio Web; en ese caso el plugin seguirá apareciendo como activado, pero no inyectará instrucciones. Volver a ponerlo en `true` reactiva la inyección. No hace falta modificar ningún preset.

## Autoprueba

1. Tras instalar, confirma en «Plugins» que está activado. Si DSH indica que hay que reiniciar o la instalación por línea de comandos no se cargó en caliente, reinicia el servicio Web existente y actualiza la página. Al crear una sesión nueva, elige «Modo estándar» en el preset del Agent.
2. Envía la siguiente tarea, que no especifica el idioma de respuesta:

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. Comprueba que el texto procedente de `description` en las tarjetas de herramientas, el informe de progreso y la respuesta final estén en el idioma configurado (chino simplificado por defecto); los comandos y la salida deben conservarse tal cual. Abre otra sesión en «Modo PTC» y repite la prueba exigiendo un único `run_code` por comando, y revisa la descripción de la fila de llamada externa. Si no ves el «Modo PTC», activa «Mostrar vista de trabajo con código» en «Ajustes generales».
4. Desactiva la inyección y repite la prueba en una sesión nueva. El modelo puede usar ese idioma de por sí, así que el idioma de salida por sí solo no demuestra si el interruptor funciona.

## Limitaciones

Es una restricción blanda mediante prompt: no cambia las herramientas que no tienen campo `description` ni traduce los títulos fijos de DSH. Los ámbitos que han desactivado el runtime-context opcional (por ejemplo, el «Modo chat» integrado) no reciben esta instrucción. En tareas largas el modelo aún puede desviarse; puedes reiterar el requisito en la tarea actual o, en el futuro, evaluar por separado el uso de un recordatorio `agent/pre-step` en el primer paso de cada turno. Tras desinstalar ya no se inyecta nada, pero no se reescribe el historial de sesiones anteriores.

## License

[MIT](LICENSE)
