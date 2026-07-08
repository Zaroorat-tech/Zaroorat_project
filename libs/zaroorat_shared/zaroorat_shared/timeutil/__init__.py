"""zaroorat_shared.timeutil — timezone-aware datetime helpers (UTC).

Scaffold only — NO logic yet. One place for the "always tz-aware, store UTC"
rule so timestamps are consistent across services and event envelopes.

Named `timeutil`, NOT `datetime`, on purpose: a module named `datetime` would
shadow the stdlib module (ruff A005) and confuse imports. Ships in the shared
lib, NOT a per-service `shared/` folder, per docs/09_Backend/FolderStructure.md.
"""
