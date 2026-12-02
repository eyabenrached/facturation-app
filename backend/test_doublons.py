import os, sys
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
sys.path.insert(0, ".")
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app import models
from app.database import Base, get_db
from app.deps import exiger_utilisateur_connecte
from app.routers import mouvements

eng = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
Base.metadata.create_all(eng)
S = sessionmaker(bind=eng)
db = S()
c = models.Client(nom_societe="ACME", responsable="R", telephone="1", email="a@b.c", adresse="x")
db.add(c)
ci = models.Circuit(point_depart="A", point_arrivee="B", prix_jour=100, prix_nuit=120)
db.add(ci); db.commit()

app = FastAPI(); app.include_router(mouvements.router)
def _db():
    s = S()
    try: yield s
    finally: s.close()
app.dependency_overrides[get_db] = _db
app.dependency_overrides[exiger_utilisateur_connecte] = lambda: None
t = TestClient(app)

base = {"date": "2026-12-05", "heure": "08:00:00", "client_id": c.id, "circuit_id": ci.id, "prix_applique": 100}
r1 = t.post("/mouvements/", json=base); print("1", r1.status_code, r1.text[:150])
r2 = t.post("/mouvements/", json=base); print("2", r2.status_code, r2.json()["detail"]["code"] if r2.status_code==409 else r2.text[:150])
r3 = t.post("/mouvements/", json={**base, "forcer": True}); print("3 forcer", r3.status_code)
r4 = t.post("/mouvements/", json={**base, "heure": "08:05:00"}); print("4 autre heure", r4.status_code)
r5 = t.post("/mouvements/", json={**base, "offert": True, "prix_applique": 0}); print("5 offert", r5.status_code)
# modif: changer heure de 4 vers 08:00 -> doublon
r6 = t.put(f"/mouvements/{r4.json()['id']}", json={**base, "heure": "08:00:00"}); print("6 modif->doublon", r6.status_code)
# modif sans changer la clé du mouvement 3 (déjà doublon) -> pas d'avertissement
r7 = t.put(f"/mouvements/{r3.json()['id']}", json={**base, "prix_applique": 110}); print("7 modif sans changer clé", r7.status_code)
# dupliquer groupe vers même date
r8 = t.post("/mouvements/dupliquer-groupe", json={"ids":[r1.json()["id"]], "nouvelle_date":"2026-12-05"}); print("8 dup groupe", r8.status_code, r8.json()["detail"]["message"][:120] if r8.status_code==409 else "")
r9 = t.post("/mouvements/dupliquer-groupe", json={"ids":[r1.json()["id"]], "nouvelle_date":"2026-12-06"}); print("9 dup nouvelle date", r9.status_code)
r10 = t.post("/mouvements/dupliquer-groupe", json={"ids":[r1.json()["id"]], "nouvelle_date":"2026-12-05", "forcer": True}); print("10 dup forcer", r10.status_code)
g = t.get("/mouvements/doublons"); print("11 groupes", g.status_code, [(x["date"], x["heure"], len(x["mouvements"])) for x in g.json()])
