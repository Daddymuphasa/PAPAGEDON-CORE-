# PAPAGEDON for Celo Hackathon

PAPAGEDON is being prepared as a Celo hackathon project: a real-time audiovisual engine where creators can register immersive music experiences on-chain for provenance, remix attribution, and collector access.

## One-Line Pitch

PAPAGEDON turns music into adaptive real-time audiovisual worlds and uses Celo to make creator provenance, remix rights, and mobile-friendly collector access verifiable.

## Why Celo

Celo is a strong fit because PAPAGEDON is creator-facing and experience-driven. The native engine does the heavy real-time rendering off-chain, while Celo provides a low-cost, EVM-compatible proof and coordination layer for:

- registering audiovisual sessions
- proving creator ownership
- linking demo videos, preset metadata, and downloadable assets
- preparing future cUSD/USDC payments for tips, access passes, licensed presets, and live visual tickets
- reaching mobile-first creators and fans

## Hackathon MVP

The fastest credible MVP keeps the C++ PGX runtime intact and adds a Celo verification layer.

1. Run PAPAGEDON locally with a demo audio track and PGX preset.
2. Record a short demo video.
3. Upload metadata for that session.
4. Hash the metadata JSON.
5. Deploy `PapagedonCeloExperienceRegistry` to Celo Sepolia.
6. Register the session hash and URI on-chain.
7. Submit the repo, video, contract address, and registration transaction.

## Celo Sepolia Values

```text
Network: Celo Sepolia Testnet
RPC: https://forno.celo-sepolia.celo-testnet.org
Chain ID: 11142220
Chain ID hex: 0xaa044c
Currency: CELO
Explorer: https://celo-sepolia.blockscout.com
Faucet: https://faucet.celo.org/celo-sepolia
```

These values are also stored in:

```text
web3/celo/celo-sepolia.json
```

## Contract

Use:

```text
web3/celo/contracts/PapagedonCeloExperienceRegistry.sol
```

The registry stores:

- creator wallet
- metadata hash
- metadata URI
- title
- PGX preset id
- creation timestamp

## Metadata

Start with:

```text
web3/celo/example-metadata/papagedon-celo-demo-session.json
```

Before the final submission, replace the placeholder links with:

- GitHub repository URL
- demo video URL
- session asset URL, if available
- deployed contract address
- registration transaction URL

## Deployment Flow

1. Add Celo Sepolia to MetaMask or Rabby.
2. Get testnet CELO from the faucet.
3. Open Remix or use a local Solidity toolchain.
4. Compile `PapagedonCeloExperienceRegistry.sol` with Solidity `0.8.24` or newer.
5. Deploy to Celo Sepolia.
6. Save the deployment transaction and contract address.

## Register the Demo Session

Hash the exact metadata file:

```powershell
Get-FileHash web3\celo\example-metadata\papagedon-celo-demo-session.json -Algorithm SHA256
```

Prefix the SHA-256 output with `0x`, then call:

```text
registerExperience(
  metadataHash,
  metadataUri,
  "PAPAGEDON Celo Creator Session",
  "SignaturePack/12_spectrum_ring"
)
```

## Submission Checklist

- GitHub repo link
- 60-90 second demo video
- Celo Sepolia contract address
- Celo explorer deployment transaction
- Celo explorer `ExperienceRegistered` transaction
- short pitch
- product roadmap

## Product Roadmap

Phase 1 is provenance: prove a creator made a PAPAGEDON audiovisual session.

Phase 2 is access: token-gated or paid sessions, preset packs, and event visuals.

Phase 3 is collaboration: remix graphs, revenue splits, and programmable licensing for artists, VJs, and venues.
