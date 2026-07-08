"""app.api — HTTP surface layer (versioned).

Holds the versioned router aggregators (v1, and future v2 as an additive
sibling). Matches the `app/api/v1/` layer in docs/09_Backend/FolderStructure.md.
Modules own their routes in app/modules/<name>/router.py; this layer only
composes them and pins the version prefix.
"""
