#!/usr/bin/env python3
"""Temporal Convolutional Network for rehabilitation-motion comparison."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import torch
from torch import nn

from lstm_motion import INPUT_SIZE, mirror_sequence


class TemporalBlock(nn.Module):
    """Residual dilated 1D-convolution block that preserves sequence length."""

    def __init__(self, in_channels: int, out_channels: int, kernel_size: int, dilation: int, dropout: float) -> None:
        super().__init__()
        padding = dilation * (kernel_size - 1) // 2
        self.network = nn.Sequential(
            nn.Conv1d(in_channels, out_channels, kernel_size, padding=padding, dilation=dilation),
            nn.BatchNorm1d(out_channels),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Conv1d(out_channels, out_channels, kernel_size, padding=padding, dilation=dilation),
            nn.BatchNorm1d(out_channels),
            nn.ReLU(),
            nn.Dropout(dropout),
        )
        self.residual = nn.Conv1d(in_channels, out_channels, 1) if in_channels != out_channels else nn.Identity()
        self.activation = nn.ReLU()

    def forward(self, values: torch.Tensor) -> torch.Tensor:
        return self.activation(self.network(values) + self.residual(values))


class SiameseMotionTCN(nn.Module):
    def __init__(
        self,
        input_size: int = INPUT_SIZE,
        channels: int = 64,
        levels: int = 4,
        kernel_size: int = 3,
        embedding_size: int = 32,
        dropout: float = 0.20,
    ) -> None:
        super().__init__()
        self.input_size = input_size
        self.channels = channels
        self.levels = levels
        self.kernel_size = kernel_size
        self.embedding_size = embedding_size
        blocks: list[nn.Module] = []
        current = input_size
        for level in range(levels):
            blocks.append(TemporalBlock(current, channels, kernel_size, 2**level, dropout))
            current = channels
        self.tcn = nn.Sequential(*blocks)
        self.pool = nn.AdaptiveAvgPool1d(1)
        self.projection = nn.Sequential(
            nn.Linear(channels, channels),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(channels, embedding_size),
        )

    def encode(self, sequence: torch.Tensor) -> torch.Tensor:
        # Input is B x time x features; Conv1d expects B x features x time.
        features = self.tcn(sequence.transpose(1, 2))
        pooled = self.pool(features).squeeze(-1)
        embedding = self.projection(pooled)
        return nn.functional.normalize(embedding, dim=1)

    def forward(self, first: torch.Tensor, second: torch.Tensor) -> torch.Tensor:
        return nn.functional.cosine_similarity(self.encode(first), self.encode(second))


def load_tcn_checkpoint(path: Path, device: str | torch.device = "cpu") -> tuple[SiameseMotionTCN, dict[str, Any]]:
    checkpoint = torch.load(path, map_location=device, weights_only=False)
    config = checkpoint["model_config"]
    model = SiameseMotionTCN(**config)
    model.load_state_dict(checkpoint["model_state"])
    model.to(device)
    model.eval()
    return model, checkpoint


@torch.no_grad()
def tcn_similarity(
    model: SiameseMotionTCN,
    standard: np.ndarray,
    user: np.ndarray,
    calibration: dict[str, float],
    device: str | torch.device = "cpu",
) -> dict[str, float | bool]:
    standard_tensor = torch.from_numpy(standard).unsqueeze(0).to(device)
    variants = [user, mirror_sequence(user)]
    cosine_values: list[float] = []
    for variant in variants:
        variant_tensor = torch.from_numpy(variant).unsqueeze(0).to(device)
        cosine_values.append(float(model(standard_tensor, variant_tensor).item()))
    best_index = int(np.argmax(cosine_values))
    cosine = cosine_values[best_index]
    negative = float(calibration.get("negative_mean", 0.0))
    positive = float(calibration.get("positive_mean", 1.0))
    denominator = max(0.05, positive - negative)
    score = float(np.clip((cosine - negative) / denominator * 100.0, 0.0, 100.0))
    return {
        "score": score,
        "cosine_similarity": cosine,
        "mirrored_user_selected": bool(best_index == 1),
    }
