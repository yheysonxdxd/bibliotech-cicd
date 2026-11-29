"""Resume en Markdown el reporte HTML de JMeter (statistics.json) y el chequeo de consistencia.

Uso: python3 performance/resumen.py performance/resultados
"""
import csv
import json
import sys
from pathlib import Path

carpeta = Path(sys.argv[1] if len(sys.argv) > 1 else "performance/resultados")
stats_path = carpeta / "reporte" / "statistics.json"

print("### Rendimiento (JMeter)\n")
if not stats_path.exists():
    print("No se generó el reporte de JMeter.")
    sys.exit(0)

stats = json.loads(stats_path.read_text(encoding="utf-8"))
print("| Petición | Muestras | Error % | Media (ms) | p90 (ms) | p95 (ms) | Máx (ms) | Peticiones/s |")
print("|---|---:|---:|---:|---:|---:|---:|---:|")
for nombre, s in stats.items():
    etiqueta = "**Total**" if nombre == "Total" else nombre
    print(
        f"| {etiqueta} | {s['sampleCount']} | {s['errorPct']:.2f} | {s['meanResTime']:.0f} "
        f"| {s['pct1ResTime']:.0f} | {s['pct2ResTime']:.0f} | {s['maxResTime']:.0f} | {s['throughput']:.1f} |"
    )

# Errores agrupados por petición y mensaje (código HTTP o aserción fallida)
jtl = carpeta / "resultados.jtl"
if jtl.exists():
    errores = {}
    with jtl.open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            if fila.get("success") == "false":
                clave = (fila["label"], fila.get("responseCode", ""), (fila.get("failureMessage") or "")[:90])
                errores[clave] = errores.get(clave, 0) + 1
    if errores:
        print("\n**Errores**\n")
        print("| Petición | Código | Mensaje | Cantidad |")
        print("|---|---|---|---:|")
        for (label, code, msg), n in sorted(errores.items(), key=lambda x: -x[1]):
            print(f"| {label} | {code} | {msg} | {n} |")
    else:
        print("\nSin errores.")
