# PAPAGEDON Celo Hackathon Application

## Project Name

PAPAGEDON

## Tagline

Adaptive real-time audiovisual worlds for music creators, verified on Celo.

## Short Description

PAPAGEDON is a real-time immersive music engine that turns audio into adaptive visual experiences. For the Celo hackathon, PAPAGEDON adds a Celo verification layer so creators can register audiovisual sessions, prove authorship, link demo assets, and prepare future mobile-friendly payments for tips, access passes, preset packs, and live visual tickets.

## Problem

Music visuals, VJ presets, livestream moments, and immersive show assets are hard to prove, license, remix, or monetize. Creators often share files and videos across platforms without a clean way to prove who made a session, which preset was used, or where collectors and collaborators should find the canonical asset.

## Solution

PAPAGEDON keeps rendering, shader execution, and audio analysis off-chain where they belong. Celo is used as the lightweight verification and coordination layer. Each important creator session has metadata stored off-chain and a hash registered on-chain, creating a durable proof that links the creator wallet, session title, PGX preset, asset URI, and timestamp.

## Why Celo

Celo is EVM-compatible, low-cost, and built for real-world mobile adoption. That makes it a strong fit for music creators and fans who need simple access rather than expensive collector workflows. PAPAGEDON can later extend the registry into Celo-native payments for tips, preset licensing, event access, and remix revenue splits.

## What We Will Demo

1. PAPAGEDON running a real-time PGX music visual session.
2. A metadata JSON file describing the session and assets.
3. A deployed `PapagedonCeloExperienceRegistry` contract on Celo Sepolia.
4. A transaction registering the session hash, URI, title, and preset id.
5. Celo explorer proof that the creator wallet registered the session.

## Tech Stack

- C++20
- CMake
- OpenGL
- PAPAGEDON PGX runtime
- GLSL shaders
- Solidity `0.8.24`
- Celo Sepolia testnet
- Remix, Foundry, or Hardhat for deployment

## Current Repository Artifacts

- Native PAPAGEDON runtime and player app
- PGX preset and shader packs
- Celo registry contract
- Celo Sepolia network config
- Example session metadata
- Celo hackathon deployment checklist

## Future Roadmap

Phase 1: creator provenance for audiovisual sessions.

Phase 2: paid creator access with cUSD or USDC, including tips, downloadable presets, and token-gated session assets.

Phase 3: remix graphs, split payments, and programmable licensing for artists, VJs, venues, and fan-made derivatives.

## One-Sentence Pitch

PAPAGEDON turns music into adaptive real-time audiovisual worlds and uses Celo to make creator provenance, remix rights, and mobile-friendly collector access verifiable.
