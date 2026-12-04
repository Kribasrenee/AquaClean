"""
SIH Backend API — Heavy Metal Pollution Monitoring System.

Modules:
  - Pollution prediction (8 ML/DL models + hybrid)
  - HPI / HEI / NPI calculator
  - IoT live sensor ingestion
  - Location monitoring
  - History & reports

Run:
    python 01_train_pollution_model.py
    python backend/app.py
"""

from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from importlib import import_module
from pathlib import Path

from flask import Flask, Response, jsonify, request
from flask_cors import CORS

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

inference = import_module("02_hybrid_inference")
from utils.iot import build_iot_record, iot_to_sample_payload, validate_iot_reading
from utils.store import (
    add_location,
    load_iot_readings,
    load_locations,
    load_predictions,
    save_iot_reading,
    save_prediction,
    summary_stats,
)

predict_future_metals = inference.predict_future_metals
calculate_indices_only = inference.calculate_indices_only
build_report_text = inference.build_report_text
load_models = inference.load_models

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MODEL_ERROR = ""
try:
    load_models()
    MODELS_READY = True
except Exception as exc:
    MODELS_READY = False
    MODEL_ERROR = str(exc)

SAMPLE_FIELDS = [
    "aluminium", "ammonia", "barium", "chloramine", "copper", "flouride",
    "bacteria", "viruses", "nitrates", "nitrites", "perchlorate", "radium",
    "selenium", "silver", "uranium",
    "lead", "arsenic", "cadmium", "mercury", "chromium",
]


def _parse_sample(data: dict) -> dict:
    return {f: float(data.get(f, 0)) for f in SAMPLE_FIELDS}


def _prediction_record(data: dict, result: dict) -> dict:
    # Optional sensor fields — stored for UI display only (not used by ML models)
    sensor_keys = ("ph", "tds", "turbidity", "conductivity", "temperature")
    sensors = {}
    for key in sensor_keys:
        if data.get(key) is not None and data.get(key) != "":
            try:
                sensors[key] = float(data[key])
            except (TypeError, ValueError):
                pass

    record = {
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "sample_id": data.get("sample_id", "S001"),
        "location_id": data.get("location_id", ""),
        "hpi_current": result["current_metals"]["hpi"],
        "hpi_future": result["predicted_metals"]["hpi"],
        "hei_current": result["current_metals"]["hei"],
        "hei_future": result["predicted_metals"]["hei"],
        "npi_current": result["current_metals"]["npi"],
        "npi_future": result["predicted_metals"]["npi"],
        "quality_status": result["quality_status"],
        "current_quality_status": result.get("current_quality_status", result["quality_status"]),
        "future_quality_status": result.get("future_quality_status"),
        "alert_level": result["alert"]["level"],
        "alert_message": result["alert"]["message"],
        "current_metals": result["current_metals"],
        "predicted_metals": result["predicted_metals"],
        "alert": result["alert"],
    }
    if sensors:
        record["sensors"] = sensors
    return record


@app.route("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "models_ready": MODELS_READY,
        "project": "SIH Heavy Metal Pollution Monitor",
        "models_count": 8,
    })


@app.route("/api/predict", methods=["POST"])
def api_predict():
    if not MODELS_READY:
        return jsonify({"error": f"Models not trained. {MODEL_ERROR}"}), 503
    data = request.get_json(force=True)
    try:
        sample = _parse_sample(data)
        trend = float(data.get("trend_factor", 1.05))
        result = predict_future_metals(sample, trend_factor=trend)
        record = _prediction_record(data, result)
        save_prediction(record)
        return jsonify({**result, **record})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400


@app.route("/api/calculate-indices", methods=["POST"])
def api_indices():
    data = request.get_json(force=True)
    sample = _parse_sample(data)
    return jsonify(calculate_indices_only(sample))


@app.route("/api/iot/live", methods=["POST"])
def api_iot_live():
    """ESP32 / Arduino sensor ingestion endpoint."""
    if not MODELS_READY:
        return jsonify({"error": "Models not trained."}), 503
    data = request.get_json(force=True)
    iot = validate_iot_reading(data)
    iot["device_id"] = data.get("device_id", "ESP32-001")
    iot["location_id"] = data.get("location_id", "LOC-001")
    iot["location_name"] = data.get("location_name", "Monitoring Point")
    iot["latitude"] = data.get("latitude")
    iot["longitude"] = data.get("longitude")

    lab = data.get("lab_values") or {}
    sample = iot_to_sample_payload(iot, lab if lab else _parse_sample(data))
    trend = float(data.get("trend_factor", 1.05))
    result = predict_future_metals(sample, trend_factor=trend)

    record = build_iot_record(iot, {
        "hpi": result["predicted_metals"]["hpi"],
        "hei": result["predicted_metals"]["hei"],
        "npi": result["predicted_metals"]["npi"],
        "quality_status": result["quality_status"],
        "alert_level": result["alert"]["level"],
    })
    save_iot_reading(record)
    save_prediction(_prediction_record(data, result))
    return jsonify({"iot": record, "prediction": result})


@app.route("/api/history")
def api_history():
    limit = int(request.args.get("limit", 50))
    return jsonify({
        "predictions": load_predictions(limit),
        "iot": load_iot_readings(limit),
        "stats": summary_stats(load_predictions(limit)),
    })


@app.route("/api/locations", methods=["GET", "POST"])
def api_locations():
    if request.method == "POST":
        data = request.get_json(force=True)
        loc = add_location(
            name=data["name"],
            lat=float(data["latitude"]),
            lon=float(data["longitude"]),
            device_id=data.get("device_id", ""),
        )
        return jsonify(loc), 201
    return jsonify(load_locations())


@app.route("/api/model-metrics")
def api_metrics():
    if not MODELS_READY:
        return jsonify({"error": "Models not trained."}), 503
    m = load_models()
    return jsonify({
        "metrics": m.get("metrics", {}),
        "hybrid_weights": m.get("hybrid_weights", {}),
    })


@app.route("/api/report", methods=["POST"])
def api_report():
    if not MODELS_READY:
        return jsonify({"error": "Models not trained."}), 503
    data = request.get_json(force=True)
    sample = _parse_sample(data)
    result = predict_future_metals(sample, float(data.get("trend_factor", 1.05)))
    text = build_report_text(result)
    return Response(
        text,
        mimetype="text/plain",
        headers={"Content-Disposition": "attachment; filename=sih_pollution_report.txt"},
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5002))
    app.run(debug=True, host="0.0.0.0", port=port)
