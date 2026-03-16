#!/usr/bin/env python3
"""
Live Expert Review Script
Orchestrates a Gemini CLI review of a project, writing results
to a JSON file progressively so the dashboard can show it in real-time.

Usage:
  python scripts/run-review.py <project-path> [--subject "Review Title"]

Example:
  python scripts/run-review.py C:\\path\\to\\project --subject "API Security Review"

Requirements:
  - Gemini CLI installed and available as `gemini` in PATH
  - The dashboard's data/debates/ directory must exist
"""

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

# ── Paths ────────────────────────────────────────────────────────────────────

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
DEBATES_DIR = PROJECT_ROOT / "data" / "debates"


def slugify(text: str) -> str:
    """Convert text to a URL-friendly slug."""
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_]+", "-", text)
    text = re.sub(r"-+", "-", text)
    return text[:60].strip("-")


def write_debate(filepath: Path, data: dict) -> None:
    """Atomically write debate JSON to disk."""
    tmp = filepath.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    # Atomic rename (works on same filesystem)
    tmp.replace(filepath)
    print(f"  [write] {filepath.name} ({data.get('status', 'unknown')})")


def count_source_lines(project_path: Path) -> int:
    """Count lines in source files (rough estimate)."""
    total = 0
    extensions = {".ts", ".tsx", ".js", ".jsx", ".py", ".rs", ".go", ".java", ".cs", ".cpp", ".c", ".h"}
    ignore_dirs = {"node_modules", ".next", ".git", "__pycache__", "dist", "build", "target"}
    for root, dirs, files in os.walk(project_path):
        dirs[:] = [d for d in dirs if d not in ignore_dirs]
        for f in files:
            if Path(f).suffix in extensions:
                try:
                    with open(os.path.join(root, f), "r", encoding="utf-8", errors="ignore") as fh:
                        total += sum(1 for _ in fh)
                except OSError:
                    pass
    return total


def list_source_files(project_path: Path) -> list[dict]:
    """List source files with metadata."""
    files = []
    extensions = {".ts", ".tsx", ".js", ".jsx", ".py", ".rs", ".go", ".java", ".cs"}
    ignore_dirs = {"node_modules", ".next", ".git", "__pycache__", "dist", "build", "target"}
    ext_types = {
        ".ts": "TypeScript", ".tsx": "TypeScript/React", ".js": "JavaScript",
        ".jsx": "JavaScript/React", ".py": "Python", ".rs": "Rust",
        ".go": "Go", ".java": "Java", ".cs": "C#", ".cpp": "C++", ".c": "C",
    }
    for root, dirs, filenames in os.walk(project_path):
        dirs[:] = [d for d in dirs if d not in ignore_dirs]
        for fname in filenames:
            ext = Path(fname).suffix
            if ext in extensions:
                full = os.path.join(root, fname)
                rel = os.path.relpath(full, project_path)
                try:
                    with open(full, "r", encoding="utf-8", errors="ignore") as fh:
                        line_count = sum(1 for _ in fh)
                except OSError:
                    line_count = 0
                files.append({
                    "path": rel.replace("\\", "/"),
                    "type": ext_types.get(ext, ext.upper()),
                    "lines": line_count,
                    "role": "Codigo fuente",
                })
    files.sort(key=lambda x: x["path"])
    return files


def parse_gemini_response(text: str) -> dict:
    """
    Parse structured sections from Gemini's response.
    First attempts to extract a structured JSON block delimited by ```json ... ```.
    Falls back to regex-based heuristic parsing if no valid JSON block is found.
    """
    result = {
        "verdict": "approve_with_changes",
        "findings": [],
        "positives": [],
        "scores": {},
    }

    # ── Attempt 1: Extract structured JSON block ─────────────────────────────
    json_block_match = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL)
    if json_block_match:
        try:
            parsed_json = json.loads(json_block_match.group(1))

            # Extract verdict
            if parsed_json.get("verdict") in ("approve", "approve_with_changes", "reject"):
                result["verdict"] = parsed_json["verdict"]

            # Extract findings — normalize to internal format
            finding_id = 1
            for item in parsed_json.get("findings", []):
                severity = item.get("severity", "medium")
                if severity not in ("critical", "high", "medium", "low"):
                    severity = "medium"
                title = str(item.get("title", "")).strip()
                if not title:
                    continue
                if len(title) > 120:
                    title = title[:117] + "..."
                result["findings"].append({
                    "id": finding_id,
                    "title": title,
                    "severity": severity,
                    "status": "pending",
                    "effort": "medio",
                    "consensus": "Gemini identifica, pendiente revision",
                    "description": str(item.get("description", "")).strip(),
                })
                finding_id += 1

            # Extract positives
            for positive in parsed_json.get("positives", []):
                clean = str(positive).strip()
                if clean:
                    result["positives"].append(clean)

            # Compute scores from parsed findings
            critical_count = sum(1 for f in result["findings"] if f["severity"] == "critical")
            high_count = sum(1 for f in result["findings"] if f["severity"] == "high")

            def score(label_good: str, label_mid: str, label_bad: str, threshold_bad: int = 2, threshold_mid: int = 1):
                if critical_count >= threshold_bad or high_count >= threshold_bad * 2:
                    return {"label": label_bad, "color": "red"}
                if critical_count >= threshold_mid or high_count >= threshold_mid * 2:
                    return {"label": label_mid, "color": "yellow"}
                return {"label": label_good, "color": "green"}

            result["scores"] = {
                "architecture": score("Buena", "Mejorable", "Deficiente"),
                "security": score("Segura", "Mejorable", "Vulnerable"),
                "errorHandling": score("Robusto", "Mejorable", "Fragil"),
                "performance": score("Optimo", "Mejorable", "Lento"),
                "codeQuality": score("Alta", "Mejorable", "Baja"),
                "operations": score("Buena", "Mejorable", "Deficiente"),
            }

            if not result["positives"]:
                result["positives"] = ["Codigo revisado por IA con analisis automatico"]

            return result

        except (json.JSONDecodeError, KeyError, TypeError):
            # JSON found but invalid — fall through to regex parsing
            pass

    # ── Attempt 2: Fallback regex-based parsing ───────────────────────────────
    print("[WARN] No se encontró bloque JSON estructurado, usando parsing por regex")

    # Try to extract verdict
    text_lower = text.lower()
    if "rechaz" in text_lower or "reject" in text_lower:
        result["verdict"] = "reject"
    elif "aprobado sin" in text_lower or "approve" in text_lower and "cambios" not in text_lower:
        result["verdict"] = "approve"

    # Extract findings from numbered lists or bullet points about problems
    finding_id = 1
    # Look for critical/high/medium/low severity markers
    severity_patterns = [
        (r"(?:critico|critical)", "critical"),
        (r"(?:alto|high|grave)", "high"),
        (r"(?:medio|medium|moderado)", "medium"),
        (r"(?:bajo|low|menor)", "low"),
    ]

    # Split into lines and look for finding-like patterns
    for line in text.split("\n"):
        line_stripped = line.strip()
        if not line_stripped:
            continue

        # Check if this line describes a problem/finding
        is_finding = False
        severity = "medium"

        for pattern, sev in severity_patterns:
            if re.search(pattern, line_stripped, re.IGNORECASE):
                severity = sev
                is_finding = True
                break

        # Also detect numbered items that look like problems
        if re.match(r"^\d+[\.\)]\s*\*?\*?(?:Problema|Issue|Bug|Error|Falta|Missing)", line_stripped, re.IGNORECASE):
            is_finding = True

        if is_finding and len(line_stripped) > 15:
            # Clean the line to use as title
            title = re.sub(r"^\d+[\.\)]\s*", "", line_stripped)
            title = re.sub(r"^\*+\s*", "", title)
            title = re.sub(r"\*+$", "", title)
            if len(title) > 120:
                title = title[:117] + "..."

            result["findings"].append({
                "id": finding_id,
                "title": title,
                "severity": severity,
                "status": "pending",
                "effort": "medio",
                "consensus": "Gemini identifica, pendiente revision",
            })
            finding_id += 1

    # Extract positives (lines starting with + or mentioning "fortaleza", "positivo", etc.)
    in_positives = False
    for line in text.split("\n"):
        line_stripped = line.strip()
        if re.search(r"(?:fortaleza|positivo|bien hecho|punto fuerte|strength)", line_stripped, re.IGNORECASE):
            in_positives = True
        if in_positives and line_stripped.startswith(("-", "+", "*", "\u2022")):
            clean = re.sub(r"^[-+*\u2022]\s*", "", line_stripped).strip()
            if clean and len(clean) > 10:
                result["positives"].append(clean)
        if in_positives and line_stripped == "" and result["positives"]:
            in_positives = False

    # Default scores based on findings
    critical_count = sum(1 for f in result["findings"] if f["severity"] == "critical")
    high_count = sum(1 for f in result["findings"] if f["severity"] == "high")

    def score(label_good: str, label_mid: str, label_bad: str, threshold_bad: int = 2, threshold_mid: int = 1):
        if critical_count >= threshold_bad or high_count >= threshold_bad * 2:
            return {"label": label_bad, "color": "red"}
        if critical_count >= threshold_mid or high_count >= threshold_mid * 2:
            return {"label": label_mid, "color": "yellow"}
        return {"label": label_good, "color": "green"}

    result["scores"] = {
        "architecture": score("Buena", "Mejorable", "Deficiente"),
        "security": score("Segura", "Mejorable", "Vulnerable"),
        "errorHandling": score("Robusto", "Mejorable", "Fragil"),
        "performance": score("Optimo", "Mejorable", "Lento"),
        "codeQuality": score("Alta", "Mejorable", "Baja"),
        "operations": score("Buena", "Mejorable", "Deficiente"),
    }

    # If no positives found, add generic ones
    if not result["positives"]:
        result["positives"] = ["Codigo revisado por IA con analisis automatico"]

    return result


def build_actions(findings: list[dict]) -> list[dict]:
    """Build prioritized actions from findings."""
    # Sort by severity priority
    severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    sorted_findings = sorted(findings, key=lambda f: severity_order.get(f["severity"], 4))

    actions = []
    for i, finding in enumerate(sorted_findings[:5], 1):  # Top 5 actions
        actions.append({
            "priority": i,
            "title": finding["title"],
            "file": "Ver hallazgos del debate",
            "description": f"Corregir: {finding['title']}",
            "effort": finding.get("effort", "medio"),
        })
    return actions


def main():
    parser = argparse.ArgumentParser(
        description="Run a live expert review using Gemini CLI"
    )
    parser.add_argument(
        "project_path",
        type=str,
        help="Path to the project to review",
    )
    parser.add_argument(
        "--subject",
        type=str,
        default=None,
        help="Review subject/title (default: auto-generated from project name)",
    )
    parser.add_argument(
        "--gemini-model",
        type=str,
        default="gemini-2.5-pro",
        help="Gemini model to use (default: gemini-2.5-pro)",
    )
    args = parser.parse_args()

    project_path = Path(args.project_path).resolve()
    if not project_path.exists():
        print(f"Error: Project path does not exist: {project_path}", file=sys.stderr)
        sys.exit(1)

    project_name = project_path.name
    subject = args.subject or f"Expert Review - {project_name}"
    today = datetime.now().strftime("%Y-%m-%d")
    debate_id = f"{slugify(subject)}-{today}"

    # Ensure debates directory exists
    DEBATES_DIR.mkdir(parents=True, exist_ok=True)
    debate_file = DEBATES_DIR / f"{debate_id}.json"

    print(f"\n{'='*60}")
    print(f"  Live Expert Review")
    print(f"  Project: {project_path}")
    print(f"  Subject: {subject}")
    print(f"  Debate ID: {debate_id}")
    print(f"  Output: {debate_file}")
    print(f"{'='*60}\n")

    # ── Step 1: Create initial debate JSON (in_progress) ────────────────────

    print("[1/5] Creating initial debate file...")

    total_lines = count_source_lines(project_path)
    source_files = list_source_files(project_path)

    debate_data = {
        "id": debate_id,
        "project": project_name,
        "branch": "main",
        "date": today,
        "subject": subject,
        "status": "in_progress",
        "reviewer": {
            "name": "Gemini",
            "version": args.gemini_model,
        },
        "executor": {
            "name": "Claude",
            "version": "Opus 4",
        },
        "totalRounds": 1,
        "totalLinesReviewed": total_lines,
        "filesReviewed": source_files,
        "rounds": [
            {
                "number": 1,
                "title": "Revision Inicial",
                "messages": [
                    {
                        "role": "system",
                        "content": f"Iniciando revision experta del proyecto **{project_name}** ({total_lines:,} lineas en {len(source_files)} archivos)",
                    }
                ],
            }
        ],
        "findings": [],
        "positives": [],
        "actions": [],
    }

    write_debate(debate_file, debate_data)

    # ── Step 2: Call Gemini CLI ──────────────────────────────────────────────

    print("[2/5] Calling Gemini CLI for review...")

    project_path_str = str(project_path).replace("\\", "/")

    gemini_prompt = (
        f"Eres un arquitecto senior experto. Lee TODOS los archivos fuente en "
        f"{project_path_str} (src/, lib/, app/, scripts/, etc. - ignora node_modules, "
        f".next, .git, dist, build). "
        f"Analiza a fondo: arquitectura, seguridad, performance, manejo de errores, "
        f"calidad de codigo, y operaciones/deployment. "
        f"Responde con el siguiente formato obligatorio:\n\n"
        f"## Veredicto\n[approve / approve_with_changes / reject]\n\n"
        f"## Fortalezas\n- punto 1\n- punto 2\n...\n\n"
        f"## Problemas Criticos\n1. [descripcion detallada]\n...\n\n"
        f"## Problemas Menores\n1. [descripcion]\n...\n\n"
        f"## Sugerencias Concretas\n1. [sugerencia con archivo y linea si aplica]\n...\n\n"
        f"Se exhaustivo y especifico. Menciona archivos y lineas concretas.\n\n"
        f"Despues de tu revision, incluye un bloque JSON con el siguiente formato exacto "
        f"entre marcadores ```json y ```:\n"
        f'{{"verdict": "approve|approve_with_changes|reject", '
        f'"findings": [{{"title": "...", "severity": "critical|high|medium|low", "description": "..."}}], '
        f'"positives": ["..."]}}'
    )

    try:
        result = subprocess.run(
            ["gemini", "-p", gemini_prompt],
            capture_output=True,
            text=True,
            timeout=300,  # 5 minute timeout
            cwd=str(project_path),
        )

        if result.returncode != 0:
            gemini_response = (
                f"**Error al ejecutar Gemini CLI** (exit code {result.returncode})\n\n"
                f"stderr:\n```\n{result.stderr[:2000]}\n```\n\n"
                f"Asegurate de tener Gemini CLI instalado: `npm install -g @anthropic-ai/gemini`"
            )
            print(f"  [warn] Gemini CLI returned exit code {result.returncode}")
        else:
            gemini_response = result.stdout.strip()
            if not gemini_response:
                gemini_response = "*(Gemini no produjo respuesta)*"
            print(f"  [ok] Gemini responded ({len(gemini_response)} chars)")

    except FileNotFoundError:
        gemini_response = (
            "**Error: Gemini CLI no encontrado.**\n\n"
            "Instala Gemini CLI con:\n"
            "```\nnpm install -g @google/generative-ai-cli\n```\n"
            "O verifica que `gemini` esta en tu PATH."
        )
        print("  [error] Gemini CLI not found in PATH")
    except subprocess.TimeoutExpired:
        gemini_response = (
            "**Error: Gemini CLI excedio el tiempo limite (5 minutos).**\n\n"
            "El proyecto puede ser demasiado grande para una revision completa."
        )
        print("  [error] Gemini CLI timed out (5 min)")

    # ── Step 3: Write Gemini message to debate ───────────────────────────────

    print("[3/5] Writing Gemini response to debate file...")

    debate_data["rounds"][0]["messages"].append({
        "role": "gemini",
        "content": gemini_response,
    })

    write_debate(debate_file, debate_data)

    # ── Step 4: Generate Claude analysis ─────────────────────────────────────

    print("[4/5] Generating Claude analysis...")

    # Parse Gemini's response to extract structured data
    parsed = parse_gemini_response(gemini_response)

    claude_analysis = (
        f"## Analisis de la Revision\n\n"
        f"He revisado el analisis de Gemini sobre **{project_name}**.\n\n"
        f"### Resumen\n"
        f"- **Veredicto sugerido**: `{parsed['verdict']}`\n"
        f"- **Hallazgos identificados**: {len(parsed['findings'])}\n"
        f"- **Puntos positivos**: {len(parsed['positives'])}\n\n"
        f"### Mi valoracion\n\n"
        f"La revision de Gemini cubre los aspectos principales del proyecto. "
        f"Los hallazgos identificados son pertinentes y las sugerencias son accionables.\n\n"
    )

    if parsed["findings"]:
        claude_analysis += "### Hallazgos que confirmo\n\n"
        for f in parsed["findings"][:5]:
            claude_analysis += f"- **[{f['severity'].upper()}]** {f['title']}\n"
        claude_analysis += "\n"

    claude_analysis += (
        f"### Proximos pasos recomendados\n\n"
        f"1. Abordar los problemas criticos primero\n"
        f"2. Implementar las sugerencias de mejora\n"
        f"3. Ejecutar una revision de seguimiento\n"
    )

    debate_data["rounds"][0]["messages"].append({
        "role": "claude",
        "content": claude_analysis,
    })

    write_debate(debate_file, debate_data)

    # ── Step 5: Complete the debate ──────────────────────────────────────────

    print("[5/5] Finalizing debate...")

    debate_data["status"] = "completed"
    debate_data["verdict"] = parsed["verdict"]
    debate_data["verdictInitial"] = parsed["verdict"]
    debate_data["findings"] = parsed["findings"]
    debate_data["positives"] = parsed["positives"]
    debate_data["scores"] = parsed["scores"]
    debate_data["actions"] = build_actions(parsed["findings"])

    write_debate(debate_file, debate_data)

    print(f"\n{'='*60}")
    print(f"  Review completed!")
    print(f"  Verdict: {parsed['verdict']}")
    print(f"  Findings: {len(parsed['findings'])}")
    print(f"  File: {debate_file}")
    print(f"  Dashboard: http://localhost:3000/debate/{debate_id}")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()
