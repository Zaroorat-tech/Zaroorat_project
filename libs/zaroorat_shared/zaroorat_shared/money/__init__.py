"""zaroorat_shared.money — money helpers (Decimal, never float).

Scaffold only — NO logic yet. Centralises the "numeric, never float" +
consistent rounding rule so every service treats money identically
(CLAUDE.md financial-correctness invariant; docs/05_Database/AuditTables.md
append-only ledgers/fares). Ships in the shared lib, NOT a per-service
`shared/` folder, per docs/09_Backend/FolderStructure.md.
"""
