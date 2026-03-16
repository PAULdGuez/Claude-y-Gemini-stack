# 🔍 Expert Review Dashboard

Dashboard para visualizar debates adversariales de revisión de código entre **Claude** y **Gemini**.

<!-- TODO: agregar screenshot -->

El dashboard muestra en tiempo real cómo dos modelos de IA debaten sobre la calidad de un proyecto: Gemini actúa como revisor externo y Claude como ejecutor/defensor, intercambiando rondas de argumentos hasta llegar a un veredicto consensuado.

---

## ✨ Features

- **Debates en tiempo real** — el dashboard se actualiza automáticamente mientras `run-review.py` escribe el JSON progresivamente
- **Dark theme** — interfaz oscura optimizada para largas sesiones de revisión
- **Scores por categoría** — visualización de puntuaciones en arquitectura, seguridad, manejo de errores, rendimiento, calidad de código y operaciones
- **Historial de debates** — lista de todas las revisiones anteriores con filtros por veredicto
- **Vista de rondas** — transcripción completa del debate con burbujas de chat diferenciadas por modelo
- **Findings y acciones** — lista de hallazgos con severidad, estado y esfuerzo estimado
- **Responsive** — funciona en escritorio y móvil con sidebar colapsable
- **Validación Zod** — los JSONs de debate se validan con esquemas estrictos al cargarlos
- **Veredictos visuales** — badges de color para `approve`, `approve_with_changes` y `reject`

---

## 🛠 Tech Stack

| Tecnología | Versión | Uso |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | Framework principal (App Router) |
| [React](https://react.dev) | 19 | UI |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Estilos |
| [TypeScript](https://www.typescriptlang.org) | 5 | Tipado estático |
| [Zod](https://zod.dev) | 3 | Validación de esquemas JSON |
| [react-markdown](https://github.com/remarkjs/react-markdown) | — | Renderizado de Markdown en mensajes |

---

## 🚀 Getting Started

### Requisitos

- Node.js 18+
- npm

### Instalación

```bash
git clone <url-del-repo>
cd expert-review-dashboard
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

---

## 🤖 Ejecutar una revisión

### Requisitos

- Python 3.8+
- [Gemini CLI](https://github.com/google-gemini/gemini-cli) instalado y disponible como `gemini` en el PATH

### Uso

```bash
python scripts/run-review.py <ruta-proyecto> [--subject 'Título'] [--gemini-model gemini-2.5-pro]
```

**Ejemplos:**

```bash
# Revisión básica
python scripts/run-review.py C:/proyectos/mi-app

# Con título personalizado
python scripts/run-review.py C:/proyectos/mi-app --subject "API Security Review"

# Con modelo específico de Gemini
python scripts/run-review.py C:/proyectos/mi-app --subject "Refactor v2" --gemini-model gemini-2.5-pro
```

El script escribe el JSON del debate progresivamente en `data/debates/`. El dashboard detecta el archivo nuevo y muestra el debate en tiempo real mientras avanza la revisión.

---

## 📁 Estructura del proyecto

```
expert-review-dashboard/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx            # Página principal — lista de debates
│   │   ├── debate/[id]/        # Página de detalle de un debate
│   │   ├── api/debate/         # API routes para leer debates
│   │   ├── layout.tsx          # Layout raíz con dark theme
│   │   ├── loading.tsx         # Skeleton de carga
│   │   └── error.tsx           # Página de error
│   ├── components/
│   │   └── ui/                 # Componentes reutilizables
│   │       ├── chat-bubble.tsx         # Burbuja de mensaje por modelo
│   │       ├── live-debate.tsx         # Vista en tiempo real del debate
│   │       ├── score-badge.tsx         # Badge de puntuación por categoría
│   │       ├── severity-badge.tsx      # Badge de severidad de findings
│   │       ├── verdict-badge.tsx       # Badge de veredicto final
│   │       └── mobile-sidebar-toggle.tsx
│   └── lib/
│       ├── debates.ts          # Capa de datos — lectura y listado de debates
│       └── types.ts            # Tipos TypeScript compartidos
├── data/
│   └── debates/                # JSONs de debates (generados por run-review.py)
├── scripts/
│   └── run-review.py           # Script Python para orquestar la revisión
├── public/                     # Assets estáticos
└── package.json
```

---

## 📄 Formato de datos

Cada debate se almacena como un archivo JSON en `data/debates/` con el siguiente esquema simplificado:

```json
{
  "id": "mi-proyecto-2026-03-15",
  "project": "Nombre del Proyecto",
  "branch": "main",
  "date": "2026-03-15",
  "subject": "Título de la revisión",
  "reviewer": { "name": "Gemini", "version": "2.5 Pro" },
  "executor": { "name": "Claude", "version": "Opus 4" },
  "status": "completed",
  "verdict": "approve_with_changes",
  "verdictInitial": "reject",
  "totalRounds": 3,
  "totalLinesReviewed": 762,
  "scores": {
    "architecture": { "label": "Buena", "color": "green" },
    "security": { "label": "N/A", "color": "green" }
  },
  "rounds": [
    {
      "number": 1,
      "title": "Revisión inicial",
      "messages": [
        { "role": "gemini", "content": "..." },
        { "role": "claude", "content": "..." }
      ]
    }
  ],
  "findings": [
    {
      "id": 1,
      "title": "Descripción del hallazgo",
      "severity": "high",
      "status": "pending",
      "effort": "2h",
      "consensus": "Acordado"
    }
  ],
  "actions": [],
  "positives": ["Punto positivo 1"],
  "filesReviewed": [{ "path": "src/app/page.tsx", "type": "tsx", "lines": 120, "role": "main" }]
}
```

Ver ejemplos reales en [`data/debates/`](data/debates/).

---

## 📝 License

MIT
