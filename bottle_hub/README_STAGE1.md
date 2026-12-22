# Bottle Hub — Stage 1 (Django Project Setup)

This directory holds Stage 1 of the standalone **Python + Django + SQLite** project requested in your brief.
(The live interactive storefront preview in this workspace runs on the platform's Node.js/React runtime.)

## Local Setup Commands

```bash
cd bottle_hub
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open `http://127.0.0.1:8000/` to confirm Stage 1 runs cleanly, and `http://127.0.0.1:8000/admin/` for Django Admin.

## Planned Stages
- Stage 1 (included here): Project setup, `config/settings.py`, SQLite config, static/media paths, session cart config.
- Stage 2: `Category`, `Product`, `Order`, `OrderItem` models & migrations.
- Stage 3: Django Admin registration with search, filters, and order inline items.
- Stage 4–7: Bootstrap 5 templates, product detail/filtering, session cart, COD checkout.
- Stage 8–9: Polish, testing, and deployment preparation.
