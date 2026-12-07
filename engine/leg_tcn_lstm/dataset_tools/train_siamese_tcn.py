#!/usr/bin/env python3
"""Train a prototype Siamese TCN on the same sequences used by the LSTM."""

from __future__ import annotations

import argparse
import random
from pathlib import Path

import numpy as np
import torch
from torch import nn

from lstm_motion import INPUT_SIZE
from tcn_motion import SiameseMotionTCN
from train_siamese_lstm import choose_device, contrastive_loss, create_pairs, evaluate, load_dataset


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT / "models" / "leg_rehab_siamese_tcn.pt"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--epochs", type=int, default=70)
    parser.add_argument("--pairs-per-epoch", type=int, default=240)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--sequence-length", type=int, default=96)
    parser.add_argument("--learning-rate", type=float, default=0.001)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--device", choices=["auto", "mps", "cpu"], default="auto")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    random.seed(args.seed)
    np.random.seed(args.seed)
    torch.manual_seed(args.seed)
    rng = np.random.default_rng(args.seed)
    device = choose_device(args.device)
    dataset = load_dataset(args.sequence_length)
    groups = sorted({str(item["group"]) for item in dataset})
    print(f"Training TCN on {len(dataset)} sequences in {len(groups)} movement groups using {device}")

    config = {
        "input_size": INPUT_SIZE,
        "channels": 64,
        "levels": 4,
        "kernel_size": 3,
        "embedding_size": 32,
        "dropout": 0.20,
    }
    model = SiameseMotionTCN(**config).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=args.learning_rate, weight_decay=1e-5)

    for epoch in range(1, args.epochs + 1):
        model.train()
        first, second, labels = create_pairs(dataset, args.pairs_per_epoch, rng)
        losses: list[float] = []
        for start in range(0, len(labels), args.batch_size):
            end = start + args.batch_size
            first_tensor = torch.from_numpy(first[start:end]).to(device)
            second_tensor = torch.from_numpy(second[start:end]).to(device)
            label_tensor = torch.from_numpy(labels[start:end]).to(device)
            optimizer.zero_grad(set_to_none=True)
            similarities = model(first_tensor, second_tensor)
            loss = contrastive_loss(similarities, label_tensor)
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            losses.append(float(loss.item()))
        if epoch == 1 or epoch % 10 == 0 or epoch == args.epochs:
            print(f"Epoch {epoch:03d}/{args.epochs}: loss={np.mean(losses):.5f}")

    model.eval()
    calibration = evaluate(model, dataset, np.random.default_rng(args.seed + 1000), device)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    checkpoint = {
        "model_type": "Siamese TCN",
        "model_state": model.state_dict(),
        "model_config": config,
        "sequence_length": args.sequence_length,
        "movement_groups": groups,
        "calibration": calibration,
        "training_sequences": len(dataset),
        "limitations": (
            "Prototype trained from one source demonstrator with augmented pairs. "
            "The augmented-pair check is not participant-level validation."
        ),
    }
    torch.save(checkpoint, args.output)
    print(
        f"Saved {args.output}\n"
        f"Positive similarity={calibration['positive_mean']:.3f}; "
        f"negative similarity={calibration['negative_mean']:.3f}; "
        f"augmented-pair accuracy={calibration['augmented_pair_accuracy']:.1%}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
