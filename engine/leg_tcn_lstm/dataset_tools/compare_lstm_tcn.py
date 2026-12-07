#!/usr/bin/env python3
"""Compare LSTM and TCN on identical augmented movement pairs."""

from __future__ import annotations

import argparse
import csv
import json
import time
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import torch

from lstm_motion import load_lstm_checkpoint
from tcn_motion import load_tcn_checkpoint
from train_siamese_lstm import create_pairs, load_dataset


ROOT = Path(__file__).resolve().parent.parent


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lstm-model", type=Path, default=ROOT / "models" / "leg_rehab_siamese_lstm.pt")
    parser.add_argument("--tcn-model", type=Path, default=ROOT / "models" / "leg_rehab_siamese_tcn.pt")
    parser.add_argument("--pairs", type=int, default=1000)
    parser.add_argument("--seed", type=int, default=2026)
    parser.add_argument("--output-dir", type=Path, default=ROOT / "outputs" / "model_comparison")
    return parser.parse_args()


def auc_score(labels: np.ndarray, scores: np.ndarray) -> float:
    positive = scores[labels == 1]
    negative = scores[labels == 0]
    return float(((positive[:, None] > negative[None, :]).mean()
                  + 0.5 * (positive[:, None] == negative[None, :]).mean()))


@torch.no_grad()
def measure(model: torch.nn.Module, first: np.ndarray, second: np.ndarray, labels: np.ndarray) -> dict[str, float | int]:
    model.eval()
    batch_size = 64
    outputs: list[np.ndarray] = []
    start_time = time.perf_counter()
    for start in range(0, len(labels), batch_size):
        end = start + batch_size
        values = model(torch.from_numpy(first[start:end]), torch.from_numpy(second[start:end]))
        outputs.append(values.numpy())
    elapsed = time.perf_counter() - start_time
    scores = np.concatenate(outputs)
    positive = scores[labels == 1]
    negative = scores[labels == 0]
    threshold = float((positive.mean() + negative.mean()) / 2)
    predictions = scores >= threshold
    return {
        "positive_mean": float(positive.mean()),
        "negative_mean": float(negative.mean()),
        "separation": float(positive.mean() - negative.mean()),
        "threshold": threshold,
        "augmented_pair_accuracy": float((predictions == labels.astype(bool)).mean()),
        "auc": auc_score(labels, scores),
        "cpu_ms_per_pair": float(elapsed / len(labels) * 1000.0),
        "parameters": int(sum(parameter.numel() for parameter in model.parameters())),
    }


def main() -> int:
    args = parse_args()
    lstm, lstm_checkpoint = load_lstm_checkpoint(args.lstm_model, "cpu")
    tcn, tcn_checkpoint = load_tcn_checkpoint(args.tcn_model, "cpu")
    sequence_length = int(lstm_checkpoint.get("sequence_length", 96))
    if int(tcn_checkpoint.get("sequence_length", 96)) != sequence_length:
        raise ValueError("LSTM and TCN checkpoints use different sequence lengths")
    dataset = load_dataset(sequence_length)
    first, second, labels = create_pairs(dataset, args.pairs, np.random.default_rng(args.seed))

    warm_first = torch.from_numpy(first[:8])
    warm_second = torch.from_numpy(second[:8])
    with torch.no_grad():
        lstm(warm_first, warm_second)
        tcn(warm_first, warm_second)

    rows = []
    for name, model, path in (("LSTM", lstm, args.lstm_model), ("TCN", tcn, args.tcn_model)):
        result = measure(model, first, second, labels)
        result.update({"model": name, "model_file_mb": path.stat().st_size / 1024 / 1024})
        rows.append(result)

    output = args.output_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    payload = {
        "evaluation": "Same augmented pairs for both models; not independent participant validation",
        "source_sequences": len(dataset),
        "pairs": args.pairs,
        "seed": args.seed,
        "models": rows,
    }
    (output / "lstm_vs_tcn.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")
    with (output / "lstm_vs_tcn.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

    labels_display = [row["model"] for row in rows]
    accuracy = [100 * float(row["augmented_pair_accuracy"]) for row in rows]
    auc = [100 * float(row["auc"]) for row in rows]
    speed = [float(row["cpu_ms_per_pair"]) for row in rows]
    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    colors = ["#4F6BED", "#1C9A69"]
    x = np.arange(len(rows))
    axes[0].bar(x - .17, accuracy, .34, label="Accuracy", color=colors[0])
    axes[0].bar(x + .17, auc, .34, label="AUC", color=colors[1])
    axes[0].set_xticks(x, labels_display)
    axes[0].set_ylim(0, 105)
    axes[0].set_ylabel("Percent")
    axes[0].set_title("Same augmented evaluation pairs")
    axes[0].legend()
    axes[1].bar(labels_display, speed, color=colors)
    axes[1].set_ylabel("CPU milliseconds per pair")
    axes[1].set_title("Batch inference speed (lower is faster)")
    fig.suptitle("Siamese LSTM vs TCN prototype comparison", fontsize=16)
    fig.text(.5, .01, "20 source clips from one demonstrator; this is engineering evidence, not clinical validation.", ha="center", color="#5E6873")
    fig.tight_layout(rect=(0, .05, 1, .92))
    fig.savefig(output / "lstm_vs_tcn.png", dpi=170)
    plt.close(fig)

    lines = [
        "# LSTM vs TCN comparison",
        "",
        f"Both models were evaluated on the same {args.pairs} augmented pairs made from {len(dataset)} source clips.",
        "These pairs come from the training source set, so this is not independent participant-level validation.",
        "",
        "| Model | Accuracy | AUC | Positive mean | Negative mean | Parameters | CPU ms/pair |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for row in rows:
        lines.append(
            f"| {row['model']} | {100*row['augmented_pair_accuracy']:.1f}% | {100*row['auc']:.1f}% | "
            f"{row['positive_mean']:.3f} | {row['negative_mean']:.3f} | {row['parameters']:,} | "
            f"{row['cpu_ms_per_pair']:.3f} |"
        )
    winner = max(rows, key=lambda row: float(row["augmented_pair_accuracy"]))
    lines.extend([
        "",
        f"On this limited augmented check, **{winner['model']}** had the higher pair-classification accuracy.",
        "A participant-separated test set is still required before choosing a model for real form scoring.",
    ])
    (output / "LSTM_VS_TCN.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    print(f"\nSaved comparison to {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
