"""Narra narracao.json com o Chatterbox Multilingual (MIT, livre para uso comercial), na CPU.

    python narrar.py PASTA_DE_SAIDA voz-de-referencia.wav [semente ...]

Sai um WAV por fala e semente. Escolha o melhor de cada fala, trate e salve como 0.mp3 a 7.mp3 em
VOZ_DIR, para o montar.mjs. narracao.json traz o texto como se fala ("lôgo"); falas.json, como se escreve na legenda.
A animacao vem da voz de referencia: uma gravacao com tom alto e variado (partiu do Kokoro,
Apache-2.0, voz pf_dora). Subir so o "exaggeration" muda pouco.
"""

import json
import os
import sys

import soundfile as sf
import torch

carregar = torch.load
torch.load = lambda *a, **k: carregar(*a, **{**k, "map_location": "cpu"})

from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402

saida, referencia, *sementes = sys.argv[1:]
aqui = os.path.dirname(os.path.abspath(__file__))
falas = json.load(open(os.path.join(aqui, "narracao.json"), encoding="utf-8"))
modelo = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
os.makedirs(saida, exist_ok=True)
for semente in map(int, sementes or ["7"]):
    for i, fala in enumerate(falas):
        torch.manual_seed(semente)
        onda = modelo.generate(
            fala, language_id="pt", audio_prompt_path=referencia, exaggeration=0.9, cfg_weight=0.4
        )
        sf.write(os.path.join(saida, f"{i}_{semente}.wav"), onda.squeeze().numpy(), modelo.sr)
