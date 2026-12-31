from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from pathlib import Path
from .core import fresh, solve, methods, measure
from .world import island_step
import sqlite3, json, os
from contextlib import closing

app = FastAPI(title="ConceptQuest")
root = Path(__file__).resolve().parents[1]
web = root / "frontend/dist"


class Request(BaseModel):
    k: int = Field(ge=0, le=7)
    seed: int = Field(1, ge=1, le=999999)
    level: int = Field(1, ge=0, le=2)
    s: dict = {}
    m: str = ""
    j: int = 0


@app.get("/api/health")
def health():
    return {"ready": True}


@app.post("/api/{action}")
def game(action: str, r: Request):
    k = r.k
    s = r.s
    try:
        if len(json.dumps(s)) > 12000:
            raise ValueError("Board too large")
        if action == "new":
            return dict(s=fresh(k, r.seed, r.level), methods=methods[k])
        if action == "solve":
            return solve(k, s, r.m)
        if action == "step" and k == 6:
            return island_step(s, r.j)
        if action == "compare":
            return {
                m: measure(k, s or fresh(k, r.seed, r.level), m) for m in methods[k]
            }
    except (
        ValueError,
        TypeError,
        IndexError,
        KeyError,
        ArithmeticError,
        RecursionError,
    ) as e:
        raise HTTPException(422, str(e))
    raise HTTPException(404)


class Event(BaseModel):
    name: str = Field(min_length=1, max_length=30)
    key: str = Field("", max_length=80)
    win: bool = False
    k: int = Field(0, ge=0, le=7)
    assisted: bool = False
    reset: bool = False
    seconds: int = Field(0, ge=0)


@app.post("/profile")
def profile(e: Event):
    with closing(
        sqlite3.connect(os.getenv("CQ_DB", root / "progress.sqlite"))
    ) as db, db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS events(name,key,k,win,assisted,seconds,day DEFAULT CURRENT_DATE, UNIQUE(name,key))"
        )
        if e.reset:
            db.execute("DELETE FROM events WHERE name=?", (e.name,))
        elif e.key:
            db.execute(
                "INSERT OR IGNORE INTO events(name,key,k,win,assisted,seconds) VALUES(?,?,?,?,?,?)",
                (e.name, e.key, e.k, e.win, e.assisted, e.seconds),
            )
        db.row_factory = sqlite3.Row
        return dict(
            events=[
                dict(x)
                for x in db.execute(
                    "SELECT * FROM events WHERE name=? ORDER BY rowid", (e.name,)
                )
            ],
            rank=[
                dict(x)
                for x in db.execute(
                    "SELECT name,sum(win)*50 xp FROM events GROUP BY name ORDER BY xp DESC"
                )
            ],
        )


@app.get("/{route:path}")
def frontend(route: str):
    f = (web / route).resolve()
    return FileResponse(
        f if f.is_relative_to(web) and f.is_file() else web / "index.html"
    )
