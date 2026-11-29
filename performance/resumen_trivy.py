"""Convierte el JSON de Trivy en una tabla Markdown de hallazgos (para el resumen del job).

Uso: python3 performance/resumen_trivy.py seguridad/trivy-backend.json
"""
import json
import sys
from collections import Counter

ORDEN = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}

datos = json.load(open(sys.argv[1], encoding="utf-8"))
vulns = []
for r in datos.get("Results", []):
    for v in r.get("Vulnerabilities") or []:
        vulns.append((r.get("Target", ""), v))

print("### Seguridad (Trivy)\n")
conteo = Counter(v["Severity"] for _, v in vulns)
print("| Severidad | Cantidad |\n|---|---:|")
for sev in sorted(ORDEN, key=ORDEN.get):
    print(f"| {sev} | {conteo.get(sev, 0)} |")

print("\n| Severidad | Paquete | Instalada | Corregida en | CVE | Origen |")
print("|---|---|---|---|---|---|")
for target, v in sorted(vulns, key=lambda x: (ORDEN.get(x[1]["Severity"], 9), x[1]["PkgName"])):
    if v["Severity"] in ("CRITICAL", "HIGH", "MEDIUM"):
        print(
            f"| {v['Severity']} | {v['PkgName']} | {v.get('InstalledVersion', '')} "
            f"| {v.get('FixedVersion', '—') or '—'} | {v['VulnerabilityID']} | {target.split('/')[-1]} |"
        )
