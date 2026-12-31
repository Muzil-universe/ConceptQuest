import pytest
from backend.core import fresh, solve, methods, measure
from backend.puzzles import sudoku, peers
from backend.search import legal, neighbors
from backend.world import step, island_step
from backend.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


@pytest.mark.parametrize("k", range(8))
def test_api(k):
    r = client.post("/api/new", json={"k": k}).json()
    for m in r["methods"]:
        data = dict(k=k, s=r["s"], m=m)
        a = client.post("/api/solve", json=data).json()
        assert a["frames"] and a["stats"]["ms"] >= 0
        assert solve(k, r["s"], m)["frames"] == a["frames"]


@pytest.mark.parametrize("seed", range(1, 11))
def test_search(seed):
    s = fresh(0, seed)
    for m in methods[0]:
        path = solve(0, s, m)["path"]
        assert all(j in neighbors(i, 9) and s["a"][j] for i, j in zip(path, path[1:]))
        assert path[-1] == 80
    assert solve(0, s, "A*")["stats"]["cost"] == solve(0, s, "UCS")["stats"]["cost"]
    s["a"] = [1] * 81
    assert solve(0, s, "BFS")["stats"]["steps"] == 16
    s["a"][1] = s["a"][9] = 0
    assert not solve(0, s, "A*")["path"]
    s["goal"] = 0
    assert solve(0, s, "UCS")["path"] == [0]


@pytest.mark.parametrize("seed", range(1, 6))
def test_minimax(seed):
    s = fresh(1, seed)
    for turn in range(6):
        a, b = [solve(1, s, m) for m in methods[1][:2]]
        assert a["move"] == b["move"] and a["stats"]["value"] == b["stats"]["value"]
        assert a["stats"]["nodes"] <= b["stats"]["nodes"]
        assert a["move"] in legal(s["a"], s["turn"])
        s["a"][a["move"]] = s["turn"]
        s["turn"] *= -1
    s["a"] = [1] * 25
    assert solve(1, s, "Minimax")["move"] == None


@pytest.mark.parametrize("level", range(3))
def test_unique(level):
    s = fresh(2, 2, level)
    assert sudoku(s, "MRV", 2)["count"] == 1
    for m in methods[2]:
        a = solve(2, s, m)["frames"][-1]["a"]
        assert all(
            x
            and (not s["given"][i] or x == s["given"][i])
            and all(a[j] != x for j in peers(s["n"], i))
            for i, x in enumerate(a)
        )
    s["a"][:2] = [2, 2]
    assert not solve(2, s, "MRV")["count"]


def test_bayes():
    s = fresh(3)
    s["likes"][0] = [0.2, 0.3, 0.4, 0.1]
    s["used"] = [0]
    o = solve(3, s, "Information gain")
    assert sum(o["p"]) == pytest.approx(1)
    assert o["p"] == pytest.approx(s["likes"][0])
    s["used"] = [0, 0]
    with pytest.raises(ValueError):
        solve(3, s, "Fixed")


def test_bellman():
    s = fresh(4)
    s.update(battery=1, p=3, chance=100)
    o = solve(4, s, "Value iteration")
    assert (
        o["move"] == 1
        and o["stats"]["reward"] == 100
        and o["frames"][0]["values"][3] == 100
    )
    s["chance"] = 101
    with pytest.raises(ValueError):
        solve(4, s, "Random")


@pytest.mark.parametrize("seed", range(1, 9))
def test_rules(seed):
    s = fresh(5, seed)
    for m in methods[5]:
        assert solve(5, s, m)["stats"]["proved"]
    s.update(rules=[[["B"], "A"], [["A"], "B"]], goal="A")
    for m in methods[5]:
        assert not solve(5, s, m)["stats"]["proved"]
    s["facts"].append("Alarm")
    with pytest.raises(ValueError):
        solve(5, s, "Forward")


def test_island():
    s = fresh(6)
    assert island_step(s, 21)["food"] == s["food"] + 3
    for m in methods[6]:
        before = solve(6, s, m)["move"]
        assert before in neighbors(20, 5)
        s["a"][2] = 5
        assert solve(6, s, m)["move"] == before
    with pytest.raises(ValueError):
        island_step(s, 4)


@pytest.mark.parametrize("seed", range(1, 8))
def test_delivery(seed):
    s = fresh(7, seed)
    o = solve(7, s, "Exact")
    path = o["path"]
    assert set(s["todo"]) <= set(path)
    assert sum(s["roads"][i][j] for i, j in zip(path, path[1:])) == o["stats"]["cost"]
    for m in methods[7]:
        assert solve(7, s, m)["stats"]["cost"] >= o["stats"]["cost"]
    s["roads"] = [[0] * 8 for _ in range(8)]
    assert solve(7, s, "Exact")["stats"]["cost"] == -1


def test_profile(tmp_path, monkeypatch):
    monkeypatch.setenv("CQ_DB", str(tmp_path / "tmp.sqlite"))
    for _ in range(2):
        assert (
            client.post("/profile", json=dict(name="x", key="quiz-0", win=True)).json()[
                "rank"
            ][0]["xp"]
            == 50
        )
    assert not client.post("/profile", json=dict(name="x", reset=True)).json()["events"]
    assert client.post("/api/new", json=dict(k=8)).status_code == 422
