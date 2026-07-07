.PHONY: install dev-up migrate run test lint fmt
install:                       ## editable shared lib + app + dev deps
	pip install -e libs/zaroorat_shared
	pip install -e ".[dev]"
dev-up:                        ## local infra: postgres+postgis, redis, minio
	docker compose up -d
migrate:                       ## alembic upgrade head (one DB, all module schemas)
	alembic upgrade head
run:                           ## dev server -> GET /health
	uvicorn app.main:app --reload
test:
	pytest -q
lint:
	ruff check . && mypy app
fmt:
	ruff format .
